/**
 * RENDERIZADOR: desenha o estado atual do jogo no canvas.
 *
 * Aqui só se lê o estado, nunca se altera. Separar regras e desenho permite
 * trocar o visual inteiro sem risco de quebrar a jogabilidade.
 */

import {
  ALERTA_DE_VIDA,
  ALTURA_DA_FACHADA,
  ALTURA_VISIVEL,
  ARENA,
  INVOCADOS,
  LARGURA_ARENA,
  PORTA,
  RODADAS,
} from '../configuracao.js';
import { ACAO } from '../entidades/inimigoBase.js';
import { DURACAO_DO_SOM } from '../entidades/inimigosAvancados.js';
import { MODO_DE_MIRA } from '../entrada.js';
import { DURACAO_DA_EXPLOSAO, ESTADO } from '../jogo.js';
import { limitar } from '../mapa.js';
import {
  BORDAS_DA_MORTE,
  BORDAS_DO_AVISO,
  Escuridao,
  criarBordasDeAlerta,
  criarNevoa,
  desenharBordasDeAlerta,
  desenharBrilho,
  desenharNevoa,
} from './atmosfera.js';
import { criarCenario } from './cenario.js';
import {
  escolherAnimacao,
  escolherAnimacaoDaQueda,
  escolherVersaoDoCorpo,
  posicionarArma,
  posicionarEscudo,
} from './comuns/animacoes.js';
import {
  desenharAlcanceDoSalto,
  desenharAlvoDaChuva,
  desenharBrilhoDaZona,
  desenharCameraLenta,
  desenharHabilidadeEmUso,
  desenharRaio,
  desenharTontura,
  desenharZonaDaHabilidade,
} from './habilidades.js';
import { criarObjetos } from './objetos.js';
import { DENSIDADE, formar, pintar, tracarArcoGotico } from './pincel.js';
import { ARMAS, SPRITES } from './sprites.js';

const CORES = {
  perigo: '#ff9a4a', // tudo que avisa ou causa dano ao jogador
  tiro: '#fff1c4',
  essencia: '#7fd6c2',
  essenciaValiosa: '#d3fff2',
  sombra: 'rgb(0 0 0 / 40%)',
  olhos: '#ff8a3c',
  olhosDeVeterano: '#d65cff',
  olhosDeZumbi: '#b8ff8a',
  luzFria: '#8fe0f5', // Guardião e Vulto
  terra: '#5f452f',
  terraClara: '#8a6846',
  fervor: '#ffd76a', // reforço do Carneiro do Sino
};

const APARENCIA_DOS_PROJETEIS = {
  bala: { cor: '#fff1c4', brilho: '#ff9a4a', raioDoBrilho: 9, comprimento: 6 },
  balaPequena: { cor: '#ffe2a0', brilho: '#ff9a4a', raioDoBrilho: 6, comprimento: 4 },
  balaForte: { cor: '#ffffff', brilho: '#ffd76a', raioDoBrilho: 16, comprimento: 9 }, // Último cartucho
  chumbo: { cor: '#ffd9a8', brilho: '#ff9a4a', raioDoBrilho: 6, comprimento: 3 },
  flecha: { cor: '#e8d9b0', brilho: '#c9e29a', raioDoBrilho: 7, comprimento: 14 },
  magia: { cor: '#7fe0ff', brilho: '#4aa8ff', raioDoBrilho: 22, comprimento: 8 },
  seta: { cor: '#ff9a4a', brilho: '#ff9a4a', raioDoBrilho: 13, comprimento: 11 }, // Besteiro
};

const TODA_A_TELA = {
  x: 0,
  y: -ALTURA_DA_FACHADA,
  largura: LARGURA_ARENA,
  altura: ALTURA_VISIVEL,
};

const prefereMenosMovimento = window.matchMedia('(prefers-reduced-motion: reduce)');

export class Renderizador {
  constructor(canvas) {
    canvas.width = LARGURA_ARENA * DENSIDADE;
    canvas.height = ALTURA_VISIVEL * DENSIDADE;
    this.contexto = canvas.getContext('2d');
    this.escuridao = new Escuridao(LARGURA_ARENA, ALTURA_VISIVEL);
    this.bordasDoAviso = criarBordasDeAlerta(LARGURA_ARENA, ALTURA_VISIVEL, BORDAS_DO_AVISO);
    this.bordasDaMorte = criarBordasDeAlerta(LARGURA_ARENA, ALTURA_VISIVEL, BORDAS_DA_MORTE);
    this.mapaPreparado = null;
    this.tempo = 0; // em segundos; move chamas e névoa
  }

  /** Pinta o mapa novo e guarda tudo que depende dele. */
  prepararMapa(mapa) {
    const { imagem, portaFechada, tochas } = criarCenario(mapa);
    const imagensDosObjetos = criarObjetos(mapa.cores);
    this.mapaPreparado = mapa;
    this.cenario = imagem;
    this.portaFechada = portaFechada;
    this.nevoa = criarNevoa(mapa.cores.nevoa);
    this.objetos = [];

    mapa.desenho.forEach((letras, linha) => {
      [...letras].forEach((letra, coluna) => {
        if (!imagensDosObjetos[letra]) return;
        this.objetos.push({
          letra,
          imagem: imagensDosObjetos[letra],
          x: (coluna + 0.5) * ARENA.tamanhoBloco,
          y: (linha + 1) * ARENA.tamanhoBloco, // a base do objeto
        });
      });
    });

    const fogareiros = this.objetos
      .filter((objeto) => objeto.letra === 'F')
      .map((objeto) => ({ x: objeto.x, y: objeto.y - 17 }));
    this.chamas = [...tochas, ...fogareiros];
  }

  /** A ordem importa: o que é desenhado por último fica na frente. */
  desenhar(jogo, tempo) {
    this.tempo = prefereMenosMovimento.matches ? 0 : tempo;
    if (this.mapaPreparado !== jogo.mapa) this.prepararMapa(jogo.mapa);

    const { contexto } = this;
    contexto.save();
    contexto.imageSmoothingEnabled = false;
    // Daqui em diante usamos as unidades do jogo, com (0, 0) no canto da arena.
    contexto.scale(DENSIDADE, DENSIDADE);
    const canto = jogo.camera.obterCanto();
    contexto.scale(jogo.camera.zoom, jogo.camera.zoom);
    contexto.translate(-canto.x, -canto.y);
    this.aplicarTremor(jogo);

    // 1. Chão e tudo que fica sobre ele
    contexto.drawImage(this.cenario, 0, -ALTURA_DA_FACHADA, LARGURA_ARENA, ALTURA_VISIVEL);
    this.desenharPorta(jogo.rodadas.obterAberturaDaPorta());
    jogo.rodadas.nascimentos
      .filter(({ tipo }) => !INVOCADOS[tipo])
      .forEach((nascimento) => this.desenharNascimento(nascimento));
    jogo.zonas.forEach((zona) => this.desenharZona(zona));
    jogo.inimigos.forEach((inimigo) => this.desenharAvisoDeAtaque(inimigo));
    const { habilidadeEmUso } = jogo.jogador;
    if (habilidadeEmUso?.tipo === 'preparoDaChuva') desenharAlvoDaChuva(contexto, habilidadeEmUso);

    // 2. Personagens e objetos
    this.desenharPersonagensEObjetos(jogo);
    jogo.particulas.forEach((particula) => this.desenharParticula(particula));

    // 3. Clima
    desenharNevoa(contexto, this.nevoa, TODA_A_TELA, this.tempo, 7, 0.2);
    desenharNevoa(contexto, this.nevoa, TODA_A_TELA, this.tempo, -4, 0.14);
    this.desenharEscuridao(jogo);
    const estaEmCameraLenta = (habilidadeEmUso?.ritmoDoMundo ?? 1) < 1;
    if (estaEmCameraLenta) desenharCameraLenta(contexto, TODA_A_TELA);
    if (estaEmCameraLenta) desenharAlcanceDoSalto(contexto, jogo.jogador);
    // Antes do que brilha, para não esconder olhos e setas perto das bordas.
    this.desenharAlertaDeVida(jogo);

    // 4. O que brilha no escuro
    this.chamas.forEach((chama, indice) => this.desenharChama(chama, indice));
    this.desenharConviteDaPorta(jogo.rodadas.obterAberturaDaPorta());
    jogo.inimigos.forEach((inimigo) => this.desenharOlhos(inimigo, jogo.jogador));
    jogo.inimigos.forEach((inimigo) => this.desenharLuzDoPeito(inimigo));
    jogo.essencias.forEach((essencia) => this.desenharEssencia(essencia));
    jogo.projeteis.forEach((projetil) => this.desenharProjetil(projetil));
    jogo.explosoes.forEach((explosao) => this.desenharExplosao(explosao));
    jogo.zonas.forEach((zona) => desenharBrilhoDaZona(contexto, zona));
    jogo.raios.forEach((raio) => desenharRaio(contexto, raio));
    desenharHabilidadeEmUso(contexto, jogo.jogador, this.tempo);
    // Redesenhado aqui para o véu da câmera lenta não cobrir o jogador.
    if (estaEmCameraLenta) this.desenharJogador(jogo.jogador);
    this.desenharMira(jogo);
    contexto.restore();

    this.desenharTransicao(jogo);
  }

  aplicarTremor(jogo) {
    const deveTremer = jogo.tremorDeTela > 0 && jogo.estado === ESTADO.JOGANDO;
    if (!deveTremer || prefereMenosMovimento.matches) return;

    const sortearDesvio = () => Math.round((Math.random() - 0.5) * 5);
    this.contexto.translate(sortearDesvio(), sortearDesvio());
  }

  /* ==================== ALERTA DE VIDA BAIXA ==================== */

  /** Avisa pelas bordas da tela, para o jogador não precisar olhar o HUD. */
  desenharAlertaDeVida(jogo) {
    const { vidaDeAviso, vidaCritica, vidaQuaseNoFim, forcaNoAviso } = ALERTA_DE_VIDA;
    const parteDaVida = jogo.jogador.vida / jogo.jogador.vidaMaxima; // de 0 (morto) a 1 (cheia)
    if (parteDaVida > vidaDeAviso) return;

    // Cada gravidade vai de 0 a 1 enquanto a vida cai do primeiro limite ao segundo.
    const gravidadeDoAviso = calcularGravidade(parteDaVida, vidaDeAviso, vidaCritica);
    const gravidadeDaMorte = calcularGravidade(parteDaVida, vidaCritica, vidaQuaseNoFim);
    const pulso = parteDaVida <= vidaCritica ? this.calcularPulso(jogo.estado) : 1;

    const forcaDoAviso = forcaNoAviso + (1 - forcaNoAviso) * gravidadeDoAviso;
    desenharBordasDeAlerta(this.contexto, this.bordasDoAviso, forcaDoAviso * pulso);
    desenharBordasDeAlerta(this.contexto, this.bordasDaMorte, gravidadeDaMorte * pulso);
  }

  /** Vai e vem do vermelho. Pausado ou com menos movimento, fica fixo no máximo. */
  calcularPulso(estado) {
    const { forcaEntrePulsos, pulsosPorSegundo } = ALERTA_DE_VIDA;
    if (estado !== ESTADO.JOGANDO || prefereMenosMovimento.matches) return 1;
    const onda = 0.5 + 0.5 * Math.cos(this.tempo * pulsosPorSegundo * Math.PI * 2);
    return forcaEntrePulsos + (1 - forcaEntrePulsos) * onda;
  }

  /** Tela preta que clareia quando um mapa novo começa. */
  desenharTransicao(jogo) {
    if (jogo.escurecimento <= 0) return;
    const { canvas } = this.contexto;
    const cor = `rgb(8 9 12 / ${Math.min(1, jogo.escurecimento) * 100}%)`;
    pintar(this.contexto, cor, 0, 0, canvas.width, canvas.height);
  }

  /* ==================== PORTA ==================== */

  /** Corredor iluminado atrás das duas folhas, que se recolhem para os lados. */
  desenharPorta(abertura) {
    if (abertura === 0) return;
    const { contexto, portaFechada } = this;
    const { x, base, largura, altura } = PORTA;
    const esquerda = x - largura / 2;
    const topo = base - altura;

    contexto.save();
    tracarArcoGotico(contexto, x, base, largura, altura);
    contexto.clip();

    pintar(contexto, '#0b0a10', esquerda, topo, largura, altura);
    const luz = contexto.createLinearGradient(0, base, 0, topo);
    luz.addColorStop(0, 'rgb(255 200 120 / 85%)');
    luz.addColorStop(0.55, 'rgb(255 160 80 / 25%)');
    luz.addColorStop(1, 'rgb(255 160 80 / 0%)');
    pintar(contexto, luz, esquerda, topo, largura, altura);
    // Degraus que sobem para a próxima sala
    for (let degrau = 0; degrau < 4; degrau++) {
      const larguraDoDegrau = largura - 8 - degrau * 7;
      const y = base - 3 - degrau * 4;
      pintar(contexto, 'rgb(20 14 16 / 70%)', x - larguraDoDegrau / 2, y, larguraDoDegrau, 1.5);
    }

    // Cada folha é metade da porta fechada, cada vez mais estreita.
    const metadeDaImagem = portaFechada.width / 2;
    const larguraDaFolha = (largura / 2) * (1 - abertura * 0.8);
    contexto.drawImage(
      portaFechada,
      0,
      0,
      metadeDaImagem,
      portaFechada.height,
      esquerda,
      topo,
      larguraDaFolha,
      altura,
    );
    contexto.drawImage(
      portaFechada,
      metadeDaImagem,
      0,
      metadeDaImagem,
      portaFechada.height,
      x + largura / 2 - larguraDaFolha,
      topo,
      larguraDaFolha,
      altura,
    );
    contexto.restore();
  }

  /** Luz que sai da porta e setas no chão, para o jogador saber aonde ir. */
  desenharConviteDaPorta(abertura) {
    if (abertura === 0) return;
    const { contexto } = this;
    const { x, base } = PORTA;
    desenharBrilho(contexto, '#ffc878', x, base, 62, 0.55 * abertura);

    for (let i = 0; i < 3; i++) {
      const y = base + 16 + i * 9;
      // O brilho sobe de uma seta para a outra, em direção à porta.
      const pulso = 0.5 + 0.5 * Math.sin(this.tempo * 5 + i * 1.2);
      contexto.globalAlpha = abertura * (0.25 + 0.65 * pulso);
      formar(contexto, '#ffe3a1', [
        [x, y - 4],
        [x + 7, y + 2],
        [x + 7, y + 4.5],
        [x, y - 1.5],
        [x - 7, y + 4.5],
        [x - 7, y + 2],
      ]);
    }
    contexto.globalAlpha = 1;
  }

  /* ==================== PERSONAGENS E OBJETOS ==================== */

  /** Quem está mais embaixo na tela está mais perto, então vem na frente. */
  desenharPersonagensEObjetos(jogo) {
    const PES = 6; // os pés ficam um pouco abaixo do centro de colisão
    const itens = [
      ...this.objetos.map((objeto) => ({
        base: objeto.y,
        desenhar: () => this.desenharObjeto(objeto),
      })),
      // Quem caiu fica atrás de quem está de pé no mesmo lugar.
      ...jogo.quedas.map((queda) => ({
        base: queda.y,
        desenhar: () => this.desenharQueda(queda),
      })),
      ...jogo.inimigos.map((inimigo) => ({
        base: inimigo.y + PES,
        desenhar: () => this.desenharInimigo(inimigo, jogo.jogador),
      })),
      ...jogo.rodadas.nascimentos
        .filter(({ tipo }) => INVOCADOS[tipo])
        .map((nascimento) => ({
          base: nascimento.y + PES,
          desenhar: () => this.desenharSaidaDaTerra(nascimento),
        })),
      { base: jogo.jogador.y + PES, desenhar: () => this.desenharJogador(jogo.jogador) },
    ];

    itens.sort((a, b) => a.base - b.base).forEach((item) => item.desenhar());
  }

  desenharObjeto({ imagem, x, y }) {
    const largura = imagem.width / DENSIDADE;
    const altura = imagem.height / DENSIDADE;
    this.contexto.drawImage(imagem, x - largura / 2, y - altura + 1, largura, altura);
  }

  desenharJogador(jogador) {
    // Pisca enquanto está invulnerável.
    const estaPiscando = Math.floor(jogador.tempoInvulneravel * 12) % 2 === 1;
    this.contexto.globalAlpha = estaPiscando ? 0.4 : 1;
    const quadros = SPRITES[jogador.classe.id].normal;
    this.desenharCorpo(quadros, jogador, jogador.anguloDaMira, jogador.estaAndando);
    if (jogador.classe.id === 'martialArtist') {
      this.desenharSocoOuChute(jogador);
    } else {
      this.desenharArma(
        ARMAS[jogador.obterIdDaArma()],
        jogador,
        this.calcularAnguloDaArma(jogador),
      );
    }
    if (jogador.ataque.temSegundaPistola) this.desenharSegundaPistola(jogador);
    if (jogador.aceleracaoDosCanos > 0) this.desenharCalorDosCanos(jogador);
    this.contexto.globalAlpha = 1;
    if (jogador.tempoDoGolpe > 0) this.desenharRastroDoGolpe(jogador);
  }

  /** Fica na outra mão, do lado oposto ao da mira. */
  desenharSegundaPistola(jogador) {
    const lado = Math.cos(jogador.anguloDaMira) < 0 ? 1 : -1;
    const maoEsquerda = { x: jogador.x + lado * 5, y: jogador.y + 2 };
    this.desenharArma(ARMAS.classic, maoEsquerda, jogador.anguloDaEsquerda);
  }

  /** A ponta dos canos fica em brasa conforme a cadência sobe. */
  desenharCalorDosCanos(jogador) {
    const { distanciaDaPonta } = jogador.ataque;
    const x = jogador.x + Math.cos(jogador.anguloDaMira) * distanciaDaPonta;
    const y = jogador.y - 3 + Math.sin(jogador.anguloDaMira) * distanciaDaPonta;
    desenharBrilho(this.contexto, CORES.perigo, x, y, 9, jogador.calorDosCanos * 0.8);
  }

  /** De 0 (golpe começou) a 1 (terminou). */
  calcularProgressoDoGolpe(jogador) {
    return 1 - jogador.tempoDoGolpe / jogador.ataque.duracaoDoMovimento;
  }

  /** O machado varre o arco do golpe; as outras armas só apontam para a mira. */
  calcularAnguloDaArma(jogador) {
    const { habilidadeEmUso } = jogador;
    if (habilidadeEmUso?.tipo === 'giro') return habilidadeEmUso.angulo;
    if (habilidadeEmUso?.tipo === 'preparoDaChuva') return -Math.PI / 2; // para o céu

    if (!jogador.usaGolpe()) return jogador.anguloDaMira;

    const lado = Math.cos(jogador.anguloDaMira) < 0 ? -1 : 1;
    const anguloDeDescanso = jogador.anguloDaMira - lado * 0.9;
    if (jogador.tempoDoGolpe === 0) return anguloDeDescanso;

    const varredura = (this.calcularProgressoDoGolpe(jogador) - 0.5) * jogador.aberturaDoGolpe;
    return jogador.anguloDaMira + lado * varredura;
  }

  /** Alterna soco e chute; o membro estica e volta. */
  desenharSocoOuChute(jogador) {
    const estaGolpeando = jogador.tempoDoGolpe > 0;
    const ehChute = estaGolpeando && jogador.quantidadeDeGolpes % 3 === 0;
    const membro = ehChute ? ARMAS.perna : ARMAS.punho;
    // O seno sobe de 0 a 1 e volta a 0 no fim do movimento.
    const extensao = estaGolpeando
      ? Math.sin(this.calcularProgressoDoGolpe(jogador) * Math.PI) * 10
      : 0;
    const posicao = {
      x: jogador.x + Math.cos(jogador.anguloDaMira) * extensao,
      y: jogador.y + Math.sin(jogador.anguloDaMira) * extensao,
    };
    this.desenharArma(membro, posicao, jogador.anguloDaMira);
  }

  /** Meia-lua clara que mostra a área atingida. */
  desenharRastroDoGolpe(jogador) {
    const { contexto } = this;
    const inicio = jogador.anguloDaMira - jogador.aberturaDoGolpe / 2;
    const fim = jogador.anguloDaMira + jogador.aberturaDoGolpe / 2;
    const raio = jogador.alcanceDoGolpe;

    contexto.save();
    contexto.globalAlpha = 0.45 * (1 - this.calcularProgressoDoGolpe(jogador));
    contexto.fillStyle = CORES.tiro;
    contexto.beginPath();
    contexto.arc(jogador.x, jogador.y, raio, inicio, fim);
    contexto.arc(jogador.x, jogador.y, raio * 0.62, fim, inicio, true);
    contexto.fill();
    contexto.restore();
  }

  desenharInimigo(inimigo, jogador) {
    const { animacoes } = SPRITES[inimigo.tipo];
    if (inimigo.estaDerrubado()) {
      if (animacoes.caido) {
        this.desenharCaidoComPose(escolherVersao(animacoes.caido, inimigo)[0], inimigo);
        return;
      }
      const deitado = animacoes[escolherVersaoDoCorpo('parado', inimigo)];
      this.desenharCaido(escolherVersao(deitado, inimigo)[0], inimigo);
      return;
    }

    this.desenharInimigoAnimado(inimigo, jogador, animacoes);

    const estaPreso = inimigo.tipo === 'carrasco' && inimigo.acao === ACAO.RECUPERAR;
    if (inimigo.acao === ACAO.ATORDOADO || estaPreso) this.desenharAtordoamento(inimigo);
    if (inimigo.tempoDeFervor > 0) this.desenharFervor(inimigo);
    if (inimigo.tempoDoSom > 0) this.desenharBadalada(inimigo);
  }

  /** Uma animação para cada ação (comuns/animacoes.js). */
  desenharInimigoAnimado(inimigo, jogador, animacoes) {
    const { nome, quadro, angulo: anguloDoCorpo } = escolherAnimacao(inimigo, jogador);
    const quadros = escolherVersao(animacoes[nome], inimigo);
    const imagemDoCorpo = quadros[quadro % quadros.length];
    this.desenharSombra(inimigo);

    if (inimigo.tipo === 'guardiao') {
      this.desenharGuardiaoComEscudo(inimigo, imagemDoCorpo);
      return;
    }
    if (inimigo.tipo === 'vulto') {
      this.desenharVulto(inimigo, imagemDoCorpo);
      return;
    }
    this.desenharQuadro(imagemDoCorpo, inimigo, anguloDoCorpo);

    const arma = ARMAS[inimigo.tipo];
    if (!arma) return; // o facão, o cutelo e o incensário fazem parte do corpo
    const { imagem, angulo, avanco } = posicionarArma(inimigo, arma);
    const posicao = {
      x: inimigo.x + Math.cos(angulo) * avanco,
      y: inimigo.y + Math.sin(angulo) * avanco,
      angulo: inimigo.angulo,
    };
    this.desenharArma({ ...arma, imagem }, posicao, angulo);
  }

  /** O escudo é mais alto que ele e fica em pé no chão, à frente ou atrás. */
  desenharGuardiaoComEscudo(guardiao, imagemDoCorpo) {
    const { contexto } = this;
    const { cabo } = ARMAS.guardiao;
    const { imagem, x, y, inclinacao, estaAtras } = posicionarEscudo(guardiao, ARMAS.guardiao);
    const PES = 5.5; // dos pés até o centro do Guardião

    if (!estaAtras) this.desenharQuadro(imagemDoCorpo, guardiao, guardiao.angulo);
    contexto.save();
    contexto.translate(arredondar(guardiao.x + x), arredondar(guardiao.y + PES + y));
    contexto.rotate(inclinacao);
    if (Math.cos(guardiao.angulo) < 0) contexto.scale(-1, 1);
    contexto.drawImage(
      imagem,
      -cabo.x / DENSIDADE,
      -cabo.y / DENSIDADE,
      imagem.width / DENSIDADE,
      imagem.height / DENSIDADE,
    );
    contexto.restore();
    if (estaAtras) this.desenharQuadro(imagemDoCorpo, guardiao, guardiao.angulo);
  }

  /** Transparente enquanto não pode ser ferido, com um rastro que se apaga atrás. */
  desenharVulto(vulto, imagem) {
    const { contexto } = this;
    const opacidade = vulto.podeSerFerido() ? 1 : 0.38;
    const deixaRastro = vulto.acao === ACAO.PERSEGUIR || vulto.acao === ACAO.INVESTIR;
    const DISTANCIA = 7;
    for (const copia of deixaRastro ? [3, 2, 1] : []) {
      contexto.globalAlpha = opacidade * (0.4 - copia * 0.1);
      const posicao = {
        x: vulto.x - Math.cos(vulto.angulo) * DISTANCIA * copia,
        y: vulto.y - Math.sin(vulto.angulo) * DISTANCIA * copia,
      };
      this.desenharQuadro(imagem, posicao, vulto.angulo);
    }
    contexto.globalAlpha = opacidade;
    this.desenharQuadro(imagem, vulto, vulto.angulo);
    contexto.globalAlpha = 1;
  }

  /** O que ficou no chão: a animação de morte ou um braço que se soltou. */
  desenharQueda(queda) {
    const { animacoes } = SPRITES[queda.tipo];
    const animacao = animacoes[escolherAnimacaoDaQueda(queda)];
    const quadros = queda.ehVeterano ? animacao.veterano : animacao.normal;
    const quadro = Math.min(quadros.length - 1, Math.floor(queda.progresso * quadros.length));
    this.contexto.globalAlpha = queda.obterOpacidade();
    this.desenharQuadro(quadros[quadro], queda, queda.angulo);
    this.contexto.globalAlpha = 1;
  }

  /** Para quem tem um desenho próprio de caído, como o Carneiro, que tem quatro patas. */
  desenharCaidoComPose(imagem, inimigo) {
    this.desenharSombra(inimigo);
    this.desenharQuadro(imagem, inimigo, inimigo.angulo);
    desenharTontura(this.contexto, inimigo, this.tempo);
  }

  /** Deitado de lado no chão, sem a arma. */
  desenharCaido(imagem, inimigo) {
    const { contexto } = this;
    const largura = imagem.width / DENSIDADE;
    const altura = imagem.height / DENSIDADE;
    const alturaDoCorpo = SPRITES[inimigo.tipo].alturaDoCorpo / DENSIDADE;
    const lado = Math.cos(inimigo.angulo) < 0 ? -1 : 1;
    contexto.save();
    contexto.translate(arredondar(inimigo.x), arredondar(inimigo.y) + 4);
    contexto.scale(lado, 1);
    contexto.rotate(-Math.PI / 2);
    // O centro do corpo, e não o da imagem, fica no meio da sombra.
    contexto.drawImage(imagem, -largura / 2, alturaDoCorpo / 2 - altura, largura, altura);
    contexto.restore();
    desenharTontura(contexto, inimigo, this.tempo);
  }

  /** Duas setas douradas sobre quem ouviu o sino. */
  desenharFervor({ x, y, tipo }) {
    const alturaDoCorpo = SPRITES[tipo].alturaDoCorpo / DENSIDADE;
    const topo = y + 2 - alturaDoCorpo + Math.sin(this.tempo * 8 + x) * 1;
    for (const altura of [0, 3.5]) {
      formar(this.contexto, CORES.fervor, [
        [x, topo + altura],
        [x + 3.5, topo + altura + 3],
        [x, topo + altura + 1.5],
        [x - 3.5, topo + altura + 3],
      ]);
    }
  }

  /** Anel dourado que mostra até onde o sino alcança. */
  desenharBadalada({ x, y, tempoDoSom, dados }) {
    const { contexto } = this;
    const progresso = 1 - tempoDoSom / DURACAO_DO_SOM;
    contexto.save();
    contexto.globalAlpha = 0.7 * (1 - progresso);
    contexto.strokeStyle = CORES.fervor;
    contexto.lineWidth = 2;
    contexto.beginPath();
    contexto.arc(x, y, dados.alcanceDoSino * progresso, 0, Math.PI * 2);
    contexto.stroke();
    contexto.restore();
  }

  /** Sombra e sprite, espelhado conforme o lado para onde o corpo olha. */
  desenharCorpo(quadros, corpo, angulo, estaAndando) {
    const quadro = estaAndando ? this.escolherQuadro(corpo, quadros.length) : 0;
    this.desenharSombra(corpo);
    this.desenharQuadro(quadros[quadro], corpo, angulo);
  }

  desenharSombra({ x, y, tipo }) {
    const { contexto } = this;
    const meiaLargura = SPRITES[tipo]?.meiaSombra ?? 9;
    contexto.fillStyle = CORES.sombra;
    contexto.beginPath();
    contexto.ellipse(x, y + 6, meiaLargura, 3.5, 0, 0, Math.PI * 2);
    contexto.fill();
  }

  desenharQuadro(imagem, corpo, angulo) {
    const { contexto } = this;
    contexto.save();
    contexto.translate(arredondar(corpo.x), arredondar(corpo.y) + 7);
    if (Math.cos(angulo) < 0) contexto.scale(-1, 1);
    const largura = imagem.width / DENSIDADE;
    const altura = imagem.height / DENSIDADE;
    contexto.drawImage(imagem, -largura / 2, -altura, largura, altura);
    contexto.restore();
  }

  /** Troca de quadro conforme a distância andada, então o pé não desliza. */
  escolherQuadro(corpo, quantidade) {
    const distanciaPorQuadro = 6;
    return Math.floor((corpo.x + corpo.y) / distanciaPorQuadro) % quantidade;
  }

  desenharArma({ imagem, cabo, apoio = { x: 0, y: 0 } }, corpo, angulo) {
    const { contexto } = this;
    contexto.save();
    const lado = Math.cos(corpo.angulo ?? angulo) < 0 ? -1 : 1;
    contexto.translate(arredondar(corpo.x) + lado * apoio.x, arredondar(corpo.y) - 3 + apoio.y);
    contexto.rotate(angulo);
    // Apontando para a esquerda a arma ficaria de cabeça para baixo.
    if (Math.cos(angulo) < 0) contexto.scale(1, -1);
    contexto.drawImage(
      imagem,
      -cabo.x / DENSIDADE,
      -cabo.y / DENSIDADE,
      imagem.width / DENSIDADE,
      imagem.height / DENSIDADE,
    );
    contexto.restore();
  }

  desenharOlhos(inimigo, jogador) {
    const { olhos, angulo } = this.localizarOlhos(inimigo, jogador);
    // O rosto do Coveiro é só escuridão; e quem está caído não olha para ninguém.
    if (!olhos || inimigo.estaDerrubado()) return;
    const sprite = SPRITES[inimigo.tipo].normal[0];
    const lado = Math.cos(angulo) < 0 ? -1 : 1;
    const x = inimigo.x + (lado * (olhos.x - sprite.width / 2)) / DENSIDADE;
    const y = inimigo.y + 7 + (olhos.y - sprite.height) / DENSIDADE;
    let cor = inimigo.ehVeterano ? CORES.olhosDeVeterano : CORES.olhos;
    if (inimigo.tipo === 'zumbi') cor = CORES.olhosDeZumbi;
    const temLuzFria = inimigo.tipo === 'guardiao' || inimigo.tipo === 'vulto';
    if (temLuzFria && !inimigo.ehVeterano) cor = CORES.luzFria;
    desenharBrilho(this.contexto, cor, x, y, inimigo.ehVeterano ? 9 : 5, 0.5);
  }

  /** Com a guarda aberta, a luz do peito do Guardião brilha: é a hora de atacar. */
  desenharLuzDoPeito({ tipo, acao, x, y, tempoDaAcao, dados }) {
    if (tipo !== 'guardiao' || acao !== ACAO.RECUPERAR) return;
    const progresso = 1 - tempoDaAcao / dados.tempoRecuperando;
    const forca = Math.sin(limitar(progresso * 1.1, 0, 1) * Math.PI) ** 0.5;
    desenharBrilho(this.contexto, CORES.luzFria, x, y - 7, 15, 0.7 * forca);
  }

  /** A cabeça se mexe, então cada quadro sabe onde ficaram os olhos. */
  localizarOlhos(inimigo, jogador) {
    const { animacoes } = SPRITES[inimigo.tipo];
    const { nome, quadro, angulo } = escolherAnimacao(inimigo, jogador);
    const { olhos } = animacoes[nome];
    return { olhos: olhos[quadro % olhos.length], angulo };
  }

  desenharAtordoamento(inimigo) {
    const giro = inimigo.tempoDaAcao * 7;
    for (let i = 0; i < 3; i++) {
      const angulo = giro + (i * Math.PI * 2) / 3;
      const x = inimigo.x + Math.cos(angulo) * 9;
      const y = inimigo.y - 23 + Math.sin(angulo) * 3;
      pintar(this.contexto, CORES.tiro, arredondar(x), arredondar(y), 2, 2);
    }
  }

  /* ==================== AVISOS ==================== */

  /** Marca no chão mostrando por onde vem a investida ou a seta. */
  desenharAvisoDeAtaque(inimigo) {
    // No Coveiro, quem avisa é a pá, puxada antes de descer. O Carneiro só badala.
    const avisaSemMarca = inimigo.tipo === 'coveiro' || inimigo.tipo === 'sineiro';
    if (inimigo.acao !== ACAO.PREPARAR || avisaSemMarca) return;

    if (inimigo.tipo === 'carrasco') {
      this.desenharAvisoDaOnda(inimigo);
      return;
    }

    const { contexto } = this;
    const { velocidadeDaInvestida, tempoInvestindo } = inimigo.dados;
    const ehInvestida = velocidadeDaInvestida !== undefined;
    const comprimento = ehInvestida ? velocidadeDaInvestida * tempoInvestindo : 90;
    const largura = ehInvestida ? inimigo.raio * 2 : 1.5;

    contexto.save();
    contexto.translate(inimigo.x, inimigo.y);
    contexto.rotate(inimigo.angulo);
    const degrade = contexto.createLinearGradient(0, 0, comprimento, 0);
    degrade.addColorStop(0, 'rgb(255 154 74 / 75%)');
    degrade.addColorStop(1, 'rgb(255 154 74 / 0%)');
    pintar(contexto, degrade, 0, -largura / 2, comprimento, largura);
    contexto.restore();
  }

  /** Área que a onda do Carrasco vai cobrir, mais forte perto do golpe. */
  desenharAvisoDaOnda({ x, y, dados, tempoDaAcao }) {
    const { contexto } = this;
    const progresso = 1 - tempoDaAcao / dados.tempoPreparando;
    contexto.save();
    contexto.fillStyle = CORES.perigo;
    contexto.strokeStyle = CORES.perigo;
    contexto.lineWidth = 1.5;
    contexto.globalAlpha = 0.16;
    contexto.beginPath();
    contexto.arc(x, y, dados.alcanceDaOnda * progresso, 0, Math.PI * 2);
    contexto.fill();
    contexto.globalAlpha = 0.6;
    contexto.beginPath();
    contexto.arc(x, y, dados.alcanceDaOnda, 0, Math.PI * 2);
    contexto.stroke();
    contexto.restore();
  }

  desenharZona(zona) {
    if (zona.tipo === 'brasa') this.desenharBrasa(zona);
    else if (zona.tipo === 'onda') this.desenharOnda(zona);
    else desenharZonaDaHabilidade(this.contexto, zona);
  }

  /** Mancha queimada com chamas baixas, que somem no fim. */
  desenharBrasa({ x, y, raio, tempoRestante }) {
    const { contexto } = this;
    const forca = Math.min(1, tempoRestante / 0.8);
    contexto.save();
    contexto.globalAlpha = 0.55 * forca;
    contexto.fillStyle = '#3a1410';
    contexto.beginPath();
    contexto.ellipse(x, y, raio, raio * 0.7, 0, 0, Math.PI * 2);
    contexto.fill();

    contexto.globalAlpha = forca;
    for (let i = 0; i < 3; i++) {
      const chamaX = x + (i - 1) * raio * 0.55;
      const altura = 5 + this.oscilar(i + x) * 2 + (i === 1 ? 2 : 0);
      formar(contexto, i === 1 ? '#ffd27a' : CORES.perigo, [
        [chamaX - 2, y + 1],
        [chamaX + this.oscilar(i), y - altura],
        [chamaX + 2, y + 1],
      ]);
    }
    contexto.restore();
    desenharBrilho(contexto, CORES.perigo, x, y, raio * 2, 0.35 * forca);
  }

  desenharOnda({ x, y, raio, alcance }) {
    const { contexto } = this;
    contexto.save();
    contexto.globalAlpha = 1 - 0.6 * (raio / alcance);
    for (const [cor, espessura, recuo] of [
      [CORES.perigo, 4, 0],
      [CORES.tiro, 1.5, 3],
    ]) {
      contexto.strokeStyle = cor;
      contexto.lineWidth = espessura;
      contexto.beginPath();
      contexto.arc(x, y, Math.max(0, raio - recuo), 0, Math.PI * 2);
      contexto.stroke();
    }
    contexto.restore();
  }

  /** Círculo que se fecha até o inimigo aparecer. */
  desenharNascimento({ x, y, tempoRestante }) {
    const { contexto } = this;
    const proporcao = tempoRestante / RODADAS.tempoDeAvisoDoNascimento;
    contexto.strokeStyle = CORES.perigo;
    contexto.lineWidth = 1.5;
    for (const raio of [4 + proporcao * 10, 4]) {
      contexto.beginPath();
      contexto.ellipse(x, y + 4, raio, raio * 0.6, 0, 0, Math.PI * 2);
      contexto.stroke();
    }
    desenharBrilho(contexto, CORES.perigo, x, y + 4, 18, 0.5 * (1 - proporcao));
  }

  /**
   * Zumbi saindo do buraco: a terra se abre, a mão e a cabeça aparecem e o
   * corpo sobe. O recorte (clip) esconde o que ainda está abaixo do chão.
   */
  desenharSaidaDaTerra({ x, y, tipo, tempoRestante }) {
    const { contexto } = this;
    const progresso = 1 - tempoRestante / INVOCADOS[tipo].tempoSaindoDaTerra;
    const abertura = Math.min(1, progresso / 0.25);
    const subida = Math.max(0, (progresso - 0.2) / 0.8);
    const chao = y + 6;

    // Buraco escuro
    contexto.fillStyle = '#17100c';
    contexto.beginPath();
    contexto.ellipse(x, chao, 10 * abertura, 4 * abertura, 0, 0, Math.PI * 2);
    contexto.fill();

    // Corpo, tremendo enquanto faz força
    const quadros = SPRITES[tipo].animacoes.sairDaTerra.normal;
    const quadro = Math.floor(limitar(subida * 1.6 - 0.6, 0, 0.99) * quadros.length);
    const imagem = quadros[quadro];
    const largura = imagem.width / DENSIDADE;
    const altura = imagem.height / DENSIDADE;
    const alturaDoCorpo = SPRITES[tipo].alturaDoCorpo / DENSIDADE;
    const tremor = Math.sin(this.tempo * 40 + x) * 0.6 * (1 - subida);
    contexto.save();
    contexto.beginPath();
    contexto.rect(x - largura, chao + 1 - altura * 2, largura * 2, altura * 2);
    contexto.clip();
    // A imagem tem uma sobra em cima da cabeça; quem sobe é o corpo.
    const topo = chao + 1 - alturaDoCorpo * subida - (altura - alturaDoCorpo);
    contexto.drawImage(imagem, x - largura / 2 + tremor, topo, largura, altura);
    contexto.restore();

    // Torrões na frente do buraco, empurrados para fora
    for (let i = 0; i < 7; i++) {
      const lado = (i - 3) / 3; // de -1 a 1
      const torraoX = x + lado * 11 * abertura;
      const torraoY = chao + (1 - Math.abs(lado)) * 4 * abertura;
      const tamanho = (i % 2 === 0 ? 4 : 3) * abertura;
      const cor = i % 2 === 0 ? CORES.terra : CORES.terraClara;
      pintar(contexto, cor, torraoX - tamanho / 2, torraoY - tamanho / 2, tamanho, tamanho * 0.8);
    }
  }

  /* ==================== LUZ E EFEITOS ==================== */

  desenharEscuridao(jogo) {
    const luzesDasChamas = this.chamas.map((chama, indice) => ({
      ...chama,
      raio: 82 + this.oscilar(indice) * 5,
      forca: 0.9,
    }));
    const luzesDosTiros = jogo.projeteis.map(({ x, y }) => ({ x, y, raio: 22, forca: 0.5 }));
    const luzes = [
      { x: jogo.jogador.x, y: jogo.jogador.y, raio: 118, forca: 0.85 },
      ...luzesDasChamas,
      ...luzesDosTiros,
    ].map((luz) => ({ ...luz, y: luz.y + ALTURA_DA_FACHADA }));

    this.contexto.save();
    this.contexto.translate(0, -ALTURA_DA_FACHADA);
    this.escuridao.desenhar(this.contexto, jogo.mapa.cores.escuridao, luzes);
    this.contexto.restore();
  }

  /** Vai e vem irregular, de -1 a 1. O índice evita chamas sincronizadas. */
  oscilar(indice) {
    return (
      Math.sin(this.tempo * 9 + indice * 2.1) * 0.6 + Math.sin(this.tempo * 23 + indice * 5.3) * 0.4
    );
  }

  /** Três línguas de fogo, uma dentro da outra. */
  desenharChama({ x, y }, indice) {
    const { contexto } = this;
    const cor = this.mapaPreparado.cores.luz;
    const balanco = this.oscilar(indice);
    desenharBrilho(contexto, cor, x, y, 58 + balanco * 4, 0.3);
    desenharBrilho(contexto, cor, x, y - 2, 15, 0.8);

    const camadas = [
      { largura: 4, altura: 12, cor },
      { largura: 2.6, altura: 8, cor: '#ffe3a1' },
      { largura: 1.4, altura: 4, cor: '#ffffff' },
    ];
    for (const camada of camadas) {
      const ponta = y - camada.altura - balanco * 1.5;
      formar(contexto, camada.cor, [
        [x - camada.largura, y],
        [x - camada.largura * 0.7, y - camada.altura * 0.45],
        [x + balanco * 1.6, ponta],
        [x + camada.largura * 0.7, y - camada.altura * 0.4],
        [x + camada.largura, y],
        [x, y + 2],
      ]);
    }
  }

  desenharEssencia({ x, y, valor }) {
    const cor = valor > 1 ? CORES.essenciaValiosa : CORES.essencia;
    const flutuacao = Math.sin(this.tempo * 4 + x) * 1.2;
    const centroY = y + flutuacao;
    desenharBrilho(this.contexto, CORES.essencia, x, centroY, 10, 0.6);
    formar(this.contexto, cor, [
      [x, centroY - 3.5],
      [x + 2.2, centroY],
      [x, centroY + 3.5],
      [x - 2.2, centroY],
    ]);
  }

  desenharProjetil(projetil) {
    const { contexto } = this;
    const aparencia = APARENCIA_DOS_PROJETEIS[projetil.aparencia];
    desenharBrilho(contexto, aparencia.brilho, projetil.x, projetil.y, aparencia.raioDoBrilho, 0.6);

    contexto.save();
    contexto.translate(projetil.x, projetil.y);
    contexto.rotate(projetil.obterAngulo());
    contexto.globalAlpha = 0.45;
    pintar(contexto, aparencia.cor, -aparencia.comprimento - 6, -0.5, 9, 1); // rastro
    contexto.globalAlpha = 1;
    if (projetil.aparencia === 'magia') {
      formar(contexto, aparencia.cor, [
        [-6, 0],
        [0, -4],
        [5, 0],
        [0, 4],
      ]);
      formar(contexto, '#ffffff', [
        [-2, 0],
        [0, -2],
        [3, 0],
        [0, 2],
      ]);
    } else {
      pintar(contexto, aparencia.cor, -aparencia.comprimento / 2, -1, aparencia.comprimento, 2);
    }
    if (projetil.aparencia === 'flecha') {
      formar(contexto, '#ffffff', [
        [5, -2.5],
        [10, 0],
        [5, 2.5],
      ]);
      pintar(contexto, '#d0404a', -8, -1.5, 3, 3); // penas
    }
    contexto.restore();
  }

  /** Anel que se abre até o limite da área atingida. */
  desenharExplosao({ x, y, raio, tempoRestante }) {
    const { contexto } = this;
    const { cor, brilho } = APARENCIA_DOS_PROJETEIS.magia;
    const forca = tempoRestante / DURACAO_DA_EXPLOSAO;
    desenharBrilho(contexto, brilho, x, y, raio * 1.3, forca * 0.9);

    contexto.save();
    contexto.globalAlpha = forca;
    contexto.strokeStyle = cor;
    contexto.lineWidth = 2;
    contexto.beginPath();
    contexto.arc(x, y, raio * (1 - forca * 0.7), 0, Math.PI * 2);
    contexto.stroke();
    contexto.restore();
  }

  desenharParticula({ x, y, cor, tamanho, opacidade }) {
    const lado = arredondar(tamanho);
    this.contexto.globalAlpha = opacidade;
    pintar(this.contexto, cor, arredondar(x), arredondar(y), lado, lado);
    this.contexto.globalAlpha = 1;
  }

  /** O marcador fica no mouse ou, no teclado, à frente do jogador. */
  desenharMira(jogo) {
    const { jogador, entrada } = jogo;
    if (jogo.estado !== ESTADO.JOGANDO) return;
    if (jogador.modoDeMira === MODO_DE_MIRA.AUTOMATICA) return;

    const distancia = 45;
    const ponto =
      jogador.modoDeMira === MODO_DE_MIRA.MOUSE
        ? entrada.mouse
        : {
            x: jogador.x + Math.cos(jogador.anguloDaMira) * distancia,
            y: jogador.y + Math.sin(jogador.anguloDaMira) * distancia,
          };
    const x = arredondar(ponto.x);
    const y = arredondar(ponto.y);
    pintar(this.contexto, CORES.tiro, x - 6, y - 0.5, 4, 1);
    pintar(this.contexto, CORES.tiro, x + 2, y - 0.5, 4, 1);
    pintar(this.contexto, CORES.tiro, x - 0.5, y - 6, 1, 4);
    pintar(this.contexto, CORES.tiro, x - 0.5, y + 2, 1, 4);
  }
}

/** Cor do quadro: clarão branco ao levar dano, roxo para veteranos ou a comum. */
function escolherVersao(versoes, inimigo) {
  if (inimigo.tempoPiscando > 0) return versoes.atingido;
  return inimigo.ehVeterano ? versoes.veterano : versoes.normal;
}

/** Encaixa a posição na grade de pixels da arte, para nada ficar borrado. */
function arredondar(valor) {
  return Math.round(valor * DENSIDADE) / DENSIDADE;
}

/** 0 em "inicio", 1 em "fim" e valores intermediários enquanto a vida cai entre os dois. */
function calcularGravidade(parteDaVida, inicio, fim) {
  return limitar((inicio - parteDaVida) / (inicio - fim), 0, 1);
}
