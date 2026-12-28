/**
 * RENDERIZADOR: desenha o estado atual do jogo no canvas.
 *
 * Aqui só se lê o estado, nunca se altera. Separar regras e desenho permite
 * trocar o visual inteiro sem risco de quebrar a jogabilidade.
 */

import {
  ALTURA_DA_FACHADA,
  ALTURA_VISIVEL,
  ARENA,
  LARGURA_ARENA,
  RODADAS,
} from '../configuracao.js';
import { ACAO } from '../entidades/inimigos.js';
import { MODO_DE_MIRA } from '../entrada.js';
import { ESTADO } from '../jogo.js';
import { Escuridao, criarNevoa, desenharBrilho, desenharNevoa } from './atmosfera.js';
import { criarCenario } from './cenario.js';
import { criarObjetos } from './objetos.js';
import { DENSIDADE, formar, pintar } from './pincel.js';
import { ARMAS, OLHOS, SPRITES } from './sprites.js';

const CORES = {
  perigo: '#ff9a4a', // tudo que avisa ou causa dano ao jogador
  tiro: '#fff1c4',
  essencia: '#7fd6c2',
  essenciaValiosa: '#d3fff2',
  sombra: 'rgb(0 0 0 / 40%)',
  olhos: '#ff8a3c',
  olhosDeVeterano: '#d65cff',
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
    this.mapaPreparado = null;
    this.tempo = 0; // em segundos; move chamas e névoa
  }

  /** Pinta o mapa novo e guarda tudo que depende dele. */
  prepararMapa(mapa) {
    const { imagem, tochas } = criarCenario(mapa);
    const imagensDosObjetos = criarObjetos(mapa.cores);
    this.mapaPreparado = mapa;
    this.cenario = imagem;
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
    contexto.translate(0, ALTURA_DA_FACHADA);
    this.aplicarTremor(jogo);

    // 1. Chão e tudo que fica sobre ele
    contexto.drawImage(this.cenario, 0, -ALTURA_DA_FACHADA, LARGURA_ARENA, ALTURA_VISIVEL);
    jogo.rodadas.nascimentos.forEach((nascimento) => this.desenharNascimento(nascimento));
    jogo.inimigos.forEach((inimigo) => this.desenharAvisoDeAtaque(inimigo));

    // 2. Personagens e objetos
    this.desenharPersonagensEObjetos(jogo);
    jogo.particulas.forEach((particula) => this.desenharParticula(particula));

    // 3. Clima
    desenharNevoa(contexto, this.nevoa, TODA_A_TELA, this.tempo, 7, 0.2);
    desenharNevoa(contexto, this.nevoa, TODA_A_TELA, this.tempo, -4, 0.14);
    this.desenharEscuridao(jogo);

    // 4. O que brilha no escuro
    this.chamas.forEach((chama, indice) => this.desenharChama(chama, indice));
    jogo.inimigos.forEach((inimigo) => this.desenharOlhos(inimigo));
    jogo.essencias.forEach((essencia) => this.desenharEssencia(essencia));
    jogo.projeteis.forEach((projetil) => this.desenharProjetil(projetil));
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

  /** Tela preta que clareia quando um mapa novo começa. */
  desenharTransicao(jogo) {
    if (jogo.escurecimento <= 0) return;
    const { canvas } = this.contexto;
    const cor = `rgb(8 9 12 / ${Math.min(1, jogo.escurecimento) * 100}%)`;
    pintar(this.contexto, cor, 0, 0, canvas.width, canvas.height);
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
      ...jogo.inimigos.map((inimigo) => ({
        base: inimigo.y + PES,
        desenhar: () => this.desenharInimigo(inimigo),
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
    this.desenharCorpo(SPRITES.jogador.normal, jogador, jogador.anguloDaMira, jogador.estaAndando);
    this.desenharArma(ARMAS.jogador, jogador, jogador.anguloDaMira);
    this.contexto.globalAlpha = 1;
  }

  desenharInimigo(inimigo) {
    const versoes = SPRITES[inimigo.tipo];
    let quadros = inimigo.ehVeterano ? versoes.veterano : versoes.normal;
    if (inimigo.tempoPiscando > 0) quadros = versoes.atingido;

    const estaAndando = inimigo.acao === ACAO.PERSEGUIR;
    this.desenharCorpo(quadros, inimigo, inimigo.angulo, estaAndando);

    const arma = ARMAS[inimigo.tipo];
    if (arma) this.desenharArma(arma, inimigo, inimigo.angulo);
    if (inimigo.acao === ACAO.ATORDOADO) this.desenharAtordoamento(inimigo);
  }

  /** Sombra e sprite, espelhado conforme o lado para onde o corpo olha. */
  desenharCorpo(quadros, corpo, angulo, estaAndando) {
    const { contexto } = this;
    const quadro = estaAndando ? this.escolherQuadro(corpo, quadros.length) : 0;
    const imagem = quadros[quadro];

    contexto.fillStyle = CORES.sombra;
    contexto.beginPath();
    contexto.ellipse(corpo.x, corpo.y + 6, 9, 3.5, 0, 0, Math.PI * 2);
    contexto.fill();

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

  desenharArma({ imagem, cabo }, corpo, angulo) {
    const { contexto } = this;
    contexto.save();
    contexto.translate(arredondar(corpo.x), arredondar(corpo.y) - 3);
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

  desenharOlhos(inimigo) {
    const olhos = OLHOS[inimigo.tipo];
    const sprite = SPRITES[inimigo.tipo].normal[0];
    const lado = Math.cos(inimigo.angulo) < 0 ? -1 : 1;
    const x = inimigo.x + (lado * (olhos.x - sprite.width / 2)) / DENSIDADE;
    const y = inimigo.y + 7 + (olhos.y - sprite.height) / DENSIDADE;
    const cor = inimigo.ehVeterano ? CORES.olhosDeVeterano : CORES.olhos;
    desenharBrilho(this.contexto, cor, x, y, inimigo.ehVeterano ? 9 : 5, 0.5);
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
    if (inimigo.acao !== ACAO.PREPARAR) return;

    const { contexto } = this;
    const ehInvestida = inimigo.tipo === 'lanceiro';
    const comprimento = ehInvestida ? 140 : 90;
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
    const { pertenceAoJogador: doJogador } = projetil;
    const cor = doJogador ? CORES.tiro : CORES.perigo;
    desenharBrilho(contexto, CORES.perigo, projetil.x, projetil.y, doJogador ? 9 : 13, 0.6);

    contexto.save();
    contexto.translate(projetil.x, projetil.y);
    contexto.rotate(projetil.obterAngulo());
    contexto.globalAlpha = 0.45;
    pintar(contexto, cor, -10, -0.5, 9, 1); // rastro
    contexto.globalAlpha = 1;
    pintar(contexto, cor, -4, -1, doJogador ? 6 : 9, 2);
    contexto.restore();
  }

  desenharParticula({ x, y, cor, tamanho }) {
    pintar(this.contexto, cor, arredondar(x), arredondar(y), tamanho, tamanho);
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

/** Encaixa a posição na grade de pixels da arte, para nada ficar borrado. */
function arredondar(valor) {
  return Math.round(valor * DENSIDADE) / DENSIDADE;
}
