/**
 * INTERFACE: painel, telas e botões (tudo que é HTML, não canvas).
 */

import { CLASSES, calcularAlcance } from './classes.js';
import { INIMIGOS, INIMIGOS_AVANCADOS } from './configuracao.js';
import { criarRetrato, criarRetratoDoInimigo } from './desenho/sprites.js';
import { ESTADO } from './jogo.js';
import {
  contarForaDoMaximo,
  limiteFoiLiberado,
  listarBloqueadas,
  listarDaTrilha,
} from './sistemas/melhorias.js';
import { explicarTeclaOcupada, nomearTecla } from './teclas.js';
import { listarTrilhas } from './trilhas.js';

const TECLAS_DE_CARTA = {
  anterior: ['KeyA', 'ArrowLeft'],
  proxima: ['KeyD', 'ArrowRight'],
};

const buscar = (id) => document.getElementById(id);

/** Cada botão diz, no HTML, qual preferência muda e para qual valor. */
const BOTOES_DE_PREFERENCIA = document.querySelectorAll('[data-preferencia]');

/** Controles de som: ids no HTML e as preferências que cada um muda. */
const CONTROLES_DE_VOLUME = [
  { id: 'musica', volume: 'volumeDaMusica', mudo: 'musicaMuda' },
  { id: 'efeitos', volume: 'volumeDosEfeitos', mudo: 'efeitosMudos' },
];

export class Interface {
  constructor(jogo) {
    this.jogo = jogo;
    this.estadoMostrado = null;
    this.opcoesMostradas = null; // melhorias que estão na tela
    this.indiceDaCarta = 0; // carta visível na escolha de classe

    this.telasPorEstado = {
      [ESTADO.MENU]: buscar('tela-menu'),
      [ESTADO.CLASSES]: buscar('tela-classes'),
      [ESTADO.MELHORIA]: buscar('tela-melhoria'),
      [ESTADO.TRILHA]: buscar('tela-trilha'),
      [ESTADO.PAUSADO]: buscar('tela-pausa'),
      [ESTADO.FIM]: buscar('tela-fim'),
      [ESTADO.MANUAL]: buscar('tela-manual'),
      [ESTADO.CONFIGURACOES]: buscar('tela-configuracoes'),
      [ESTADO.ENCERRADO]: buscar('tela-encerrado'),
    };

    this.esperandoTecla = false; // verdadeiro enquanto o jogador escolhe a tecla do poder

    this.montarBestiario();
    this.marcarPreferencias();
    this.registrarEventos();
  }

  registrarEventos() {
    const { jogo } = this;
    // Um só ouvinte para todos os botões. Cartas têm som próprio, em outro lugar.
    document.addEventListener('click', ({ target }) => {
      const botao = target.closest('button');
      const temSomProprio = botao?.matches(
        '#carta-anterior, #proxima-carta, #opcoes-melhoria *, #opcoes-trilha *',
      );
      if (botao && !temSomProprio) jogo.tocarSom('botao');
    });

    aoClicar('botao-iniciar', () => jogo.abrirEscolhaDeClasse());
    aoClicar('carta-anterior', () => this.passarCarta(-1));
    aoClicar('proxima-carta', () => this.passarCarta(1));
    aoClicar('botao-jogar', () => jogo.escolherClasse(CLASSES[this.indiceDaCarta]));
    aoClicar('botao-voltar-das-classes', () => jogo.voltarAoMenu());
    aoClicar('botao-trocar-classe', () => jogo.abrirEscolhaDeClasse());
    aoClicar('botao-manual', () => jogo.abrirManual());
    aoClicar('botao-sair', () => jogo.encerrar());
    aoClicar('botao-fechar-manual', () => jogo.voltarAoEstadoAnterior());
    aoClicar('botao-configuracoes', () => jogo.abrirConfiguracoes());
    aoClicar('botao-configuracoes-na-pausa', () => jogo.abrirConfiguracoes());
    aoClicar('botao-fechar-configuracoes', () => jogo.voltarAoEstadoAnterior());
    aoClicar('botao-voltar-ao-menu', () => jogo.voltarAoMenu());

    aoClicar('botao-pausar', () => jogo.alternarPausa());
    aoClicar('botao-continuar', () => jogo.alternarPausa());
    aoClicar('botao-manual-na-pausa', () => jogo.abrirManual());
    aoClicar('botao-abandonar', () => jogo.voltarAoMenu());

    aoClicar('botao-reiniciar', () => jogo.comecar());
    aoClicar('botao-menu-no-fim', () => jogo.voltarAoMenu());

    aoClicar('aba-teclas', () => this.mostrarAba('teclas'));
    aoClicar('aba-inimigos', () => this.mostrarAba('inimigos'));

    for (const botao of BOTOES_DE_PREFERENCIA) {
      botao.addEventListener('click', () => {
        jogo.mudarPreferencia(botao.dataset.preferencia, botao.dataset.valor);
        this.marcarPreferencias();
      });
    }

    for (const controle of CONTROLES_DE_VOLUME) this.registrarControleDeVolume(controle);

    aoClicar('botao-tecla-do-poder', () => this.pedirTecla());
    // "capture" recebe a tecla antes do resto do jogo, que assim não reage a ela.
    window.addEventListener('keydown', (evento) => this.receberTecla(evento), { capture: true });

    window.addEventListener('keydown', (evento) => {
      if (evento.repeat) return;

      if (evento.code === 'KeyP' || evento.code === 'Escape') {
        const temTelaAberta = [ESTADO.MANUAL, ESTADO.CONFIGURACOES].includes(jogo.estado);
        if (temTelaAberta) jogo.voltarAoEstadoAnterior();
        else if (jogo.estado === ESTADO.CLASSES) jogo.voltarAoMenu();
        else jogo.alternarPausa();
      }
      if (jogo.estado === ESTADO.CLASSES) {
        if (TECLAS_DE_CARTA.anterior.includes(evento.code)) this.passarCarta(-1);
        if (TECLAS_DE_CARTA.proxima.includes(evento.code)) this.passarCarta(1);
      }
      // Funciona na fileira de números e no teclado numérico.
      const numero = evento.code.match(/^(?:Digit|Numpad)([1-5])$/)?.[1];
      if (!numero) return;
      const indice = Number(numero) - 1;
      if (jogo.estado === ESTADO.CLASSES) this.mostrarCarta(indice, indice - this.indiceDaCarta);
      else if (jogo.estado === ESTADO.TRILHA) jogo.escolherTrilha(indice);
      else jogo.escolherMelhoria(indice);
    });

    window.addEventListener('blur', () => {
      if (jogo.estado === ESTADO.JOGANDO) jogo.alternarPausa();
    });
  }

  registrarControleDeVolume({ id, volume, mudo }) {
    const { jogo } = this;
    const barra = buscar(`volume-${id}`);
    // "input" acontece enquanto a barra é arrastada, e "change" quando ela é solta.
    barra.addEventListener('input', () => {
      jogo.mudarPreferencia(volume, Number(barra.value));
      jogo.mudarPreferencia(mudo, false); // mexer no volume tira do mudo
      this.marcarPreferencias();
    });
    // A música já toca sozinha; os efeitos precisam de uma amostra.
    if (id === 'efeitos') barra.addEventListener('change', () => jogo.tocarSom('botao'));

    aoClicar(`mudo-${id}`, () => {
      jogo.mudarPreferencia(mudo, !jogo.preferencias[mudo]);
      this.marcarPreferencias();
    });
  }

  /** Mostra na tela de configurações tudo que está escolhido. */
  marcarPreferencias() {
    const { nome } = this.jogo.preferencias.teclaDoPoder;
    escrever('botao-tecla-do-poder', nome);
    escrever('tecla-no-manual', nome);
    for (const botao of BOTOES_DE_PREFERENCIA) {
      const { preferencia, valor } = botao.dataset;
      botao.setAttribute('aria-pressed', this.jogo.preferencias[preferencia] === valor);
    }
    for (const { id, volume, mudo } of CONTROLES_DE_VOLUME) {
      const estaMudo = this.jogo.preferencias[mudo];
      const porcentagem = this.jogo.preferencias[volume];
      buscar(`volume-${id}`).value = porcentagem;
      escrever(`valor-${id}`, estaMudo ? 'Mudo' : `${porcentagem}%`);
      buscar(`mudo-${id}`).setAttribute('aria-pressed', estaMudo);
      escrever(`mudo-${id}`, estaMudo ? 'Ligar' : 'Silenciar');
    }
  }

  /* ==================== TECLA DO PODER ==================== */

  pedirTecla() {
    this.esperandoTecla = true;
    escrever('botao-tecla-do-poder', 'Aperte uma tecla');
    escrever('aviso-da-tecla', 'Esc cancela.');
    // Sem o foco, apertar Espaço ou Enter não clica no botão de novo.
    buscar('botao-tecla-do-poder').blur();
  }

  receberTecla(evento) {
    if (!this.esperandoTecla) return;
    evento.preventDefault();
    evento.stopPropagation();
    if (evento.repeat) return;

    if (evento.code === 'Escape') {
      this.pararDeEsperarTecla();
      return;
    }
    const nome = nomearTecla(evento);
    const motivo = explicarTeclaOcupada(evento.code);
    if (motivo) {
      escrever('aviso-da-tecla', `${nome} não pode: ${motivo}. Aperte outra ou Esc.`);
      return;
    }
    this.jogo.mudarPreferencia('teclaDoPoder', { codigo: evento.code, nome });
    this.pararDeEsperarTecla();
  }

  pararDeEsperarTecla() {
    this.esperandoTecla = false;
    escrever('aviso-da-tecla', '');
    this.marcarPreferencias();
  }

  /** Abas do manual: mostra uma parte e esconde a outra. */
  mostrarAba(nomeEscolhido) {
    for (const nome of ['teclas', 'inimigos']) {
      const foiEscolhida = nome === nomeEscolhido;
      buscar(`aba-${nome}`).setAttribute('aria-selected', foiEscolhida);
      buscar(`conteudo-${nome}`).hidden = !foiEscolhida;
    }
  }

  /** Chamado a cada quadro. */
  atualizar() {
    this.atualizarPainel();
    // Ao subir dois níveis seguidos o estado é o mesmo, mas as opções são outras.
    const temNovasOpcoes = this.jogo.opcoesDeMelhoria !== this.opcoesMostradas;
    if (this.jogo.estado !== this.estadoMostrado || temNovasOpcoes) this.trocarTela();
  }

  atualizarPainel() {
    const { jogador, rodadas, recorde } = this.jogo;
    const experienciaNecessaria = jogador.obterExperienciaNecessaria();

    escrever('texto-vida', `${jogador.vida}/${jogador.vidaMaxima}`);
    escrever('texto-classe', nomearClasse(jogador));
    escrever('texto-nivel', jogador.nivel);
    escrever('texto-rodada', rodadas.numero);
    escrever('texto-inimigos', rodadas.contarRestantes(this.jogo));
    escrever('texto-recorde', recorde);
    escrever('texto-mira', jogador.modoDeMira);

    const estaJogando = this.jogo.estado === ESTADO.JOGANDO;
    escrever('anuncio', estaJogando ? rodadas.anuncio : '');
    escrever('nome-do-mapa', estaJogando && rodadas.anuncio ? rodadas.detalheDoAnuncio : '');

    preencherBarra('barra-vida', jogador.vida / jogador.vidaMaxima);
    preencherBarra('barra-experiencia', jogador.experiencia / experienciaNecessaria);
    this.atualizarHabilidade(jogador);
    buscar('hud').classList.toggle('escondido', this.jogo.camera.estaAproximada());
  }

  /** Nome da habilidade, porcentagem carregada e a barra. */
  atualizarHabilidade({ classe, carga }) {
    // Arredonda para baixo: 100% só aparece quando o poder está mesmo pronto.
    // O 0.001 compensa contas do computador que dão 28,9999 em vez de 29.
    const porcentagem = `${Math.floor(carga.proporcao * 100 + 0.001)}%`;
    const progresso = carga.estaCheia()
      ? `${porcentagem} · aperte ${this.jogo.preferencias.teclaDoPoder.nome}`
      : porcentagem;

    escrever('texto-habilidade', classe.habilidade.nome);
    escrever('texto-carga', progresso);
    preencherBarra('barra-habilidade', carga.proporcao);
    buscar('barra-habilidade').classList.toggle('cheia', carga.estaCheia());
  }

  trocarTela() {
    const { estado } = this.jogo;
    this.estadoMostrado = estado;
    this.opcoesMostradas = this.jogo.opcoesDeMelhoria;
    if (this.esperandoTecla) this.pararDeEsperarTecla(); // saiu sem escolher

    for (const [estadoDaTela, tela] of Object.entries(this.telasPorEstado)) {
      tela.hidden = estadoDaTela !== estado;
    }
    const paisagemVisivel = [ESTADO.MENU, ESTADO.CLASSES, ESTADO.ENCERRADO].includes(estado);
    buscar('paisagem').hidden = !paisagemVisivel;
    // Abre na última classe usada (na primeira vez, a Classic).
    if (estado === ESTADO.CLASSES) this.mostrarCarta(CLASSES.indexOf(this.jogo.classe));
    // Sem isto, Espaço clicaria de novo no último botão usado, como o Pausar.
    if (estado === ESTADO.JOGANDO) document.activeElement?.blur();
    if (estado === ESTADO.MELHORIA) this.montarOpcoesDeMelhoria();
    if (estado === ESTADO.TRILHA) this.montarOpcoesDeTrilha();
    if (estado === ESTADO.FIM) this.montarResumo();
  }

  montarOpcoesDeMelhoria() {
    const { jogador, opcoesDeMelhoria } = this.jogo;
    const semLimite = limiteFoiLiberado(jogador);

    const cartas = opcoesDeMelhoria.map((melhoria, indice) => {
      const carta = document.createElement('button');
      carta.className = 'carta';

      carta.append(
        criarElemento('b', `${indice + 1}. ${melhoria.nome}`),
        criarElemento('span', melhoria.descricao),
        criarElemento('small', descreverNivel(melhoria, jogador, semLimite)),
      );
      carta.addEventListener('click', () => this.jogo.escolherMelhoria(indice));
      return carta;
    });

    buscar('opcoes-melhoria').replaceChildren(...cartas);
    this.montarBloqueadas(jogador);
    buscar('aviso-sem-limite').hidden = !semLimite;
  }

  /** As que estão no máximo aparecem à parte, sem ocupar uma das 3 opções. */
  montarBloqueadas(jogador) {
    const bloqueadas = listarBloqueadas(jogador);
    const faltam = contarForaDoMaximo(jogador);
    const quantasFaltam = faltam === 1 ? 'Falta 1' : `Faltam ${faltam}`;

    const itens = bloqueadas.map((melhoria) => {
      const item = document.createElement('li');
      item.tabIndex = 0; // o aviso também abre para quem navega com Tab

      const aviso = criarElemento(
        'span',
        `Só poderá subir de novo quando todas as outras melhorias também estiverem no máximo. ${quantasFaltam}.`,
      );
      aviso.className = 'aviso-do-maximo';
      aviso.id = `aviso-${melhoria.id}`;
      aviso.setAttribute('role', 'tooltip');
      item.setAttribute('aria-describedby', aviso.id);

      item.append(criarElemento('b', melhoria.nome), criarElemento('small', 'MÁXIMO'), aviso);
      return item;
    });

    buscar('melhorias-no-maximo').replaceChildren(...itens);
    buscar('area-das-bloqueadas').hidden = itens.length === 0;
  }

  /** Uma carta para cada trilha, com as melhorias que ela libera. */
  montarOpcoesDeTrilha() {
    const { classe } = this.jogo.jogador;

    const cartas = listarTrilhas(classe).map((trilha, indice) => {
      const carta = document.createElement('button');
      carta.className = 'carta carta-de-trilha';

      const melhorias = document.createElement('ul');
      melhorias.append(
        ...listarDaTrilha(trilha).map(({ nome, descricao }) => {
          const item = document.createElement('li');
          item.append(criarElemento('strong', nome), criarElemento('span', descricao));
          return item;
        }),
      );

      carta.append(
        criarRetrato(classe.id, trilha),
        criarElemento('b', `${indice + 1}. ${trilha.nome}`),
        criarElemento('small', trilha.arma),
        criarElemento('span', trilha.descricao),
        melhorias,
      );
      carta.addEventListener('click', () => this.jogo.escolherTrilha(indice));
      return carta;
    });

    buscar('opcoes-trilha').replaceChildren(...cartas);
  }

  montarResumo() {
    const { rodadas, jogador, recorde, bateuRecorde } = this.jogo;
    const textoDoRecorde = bateuRecorde ? 'Novo recorde!' : `Seu recorde é ${recorde}.`;
    escrever(
      'resumo-partida',
      `Classe: ${nomearClasse(jogador)}. Rodadas vencidas: ${rodadas.vencidas}. Nível alcançado: ${jogador.nivel}. ${textoDoRecorde}`,
    );
  }

  /* ==================== CARTAS DE CLASSE ==================== */

  /** Avança (+1) ou volta (-1) uma carta. Depois da última vem a primeira. */
  passarCarta(sentido) {
    const quantidade = CLASSES.length;
    this.mostrarCarta((this.indiceDaCarta + sentido + quantidade) % quantidade, sentido);
  }

  /** "sentido" diz de que lado a carta entra; 0 mostra sem animação. */
  mostrarCarta(indice, sentido = 0) {
    if (sentido !== 0) this.jogo.tocarSom('virarCarta');
    this.indiceDaCarta = indice;
    const classe = CLASSES[indice];

    const carta = criarCartaDeClasse(classe);
    if (sentido > 0) carta.classList.add('entra-pela-direita');
    if (sentido < 0) carta.classList.add('entra-pela-esquerda');
    buscar('carta-de-classe').replaceChildren(carta);

    escrever('posicao-da-carta', `${indice + 1} de ${CLASSES.length}`);
    escrever('botao-jogar', `Jogar com ${classe.nome}`);
    // Com o foco aqui, Enter sempre começa com a carta que está na tela.
    buscar('botao-jogar').focus();
  }

  montarBestiario() {
    const todos = { ...INIMIGOS, ...INIMIGOS_AVANCADOS };
    const itens = Object.entries(todos).map(([tipo, dados]) => {
      const item = document.createElement('li');
      item.append(
        criarRetratoDoInimigo(tipo),
        // Quem invoca aparece ao lado da criatura que ele cria.
        ...(dados.invocado ? [criarRetratoDoInimigo(dados.invocado)] : []),
        criarElemento('b', dados.nome),
        criarElemento('small', `A partir da rodada ${dados.rodadaInicial}`),
        criarElemento('span', dados.dica),
      );
      return item;
    });
    buscar('conteudo-inimigos').replaceChildren(...itens);
  }
}

/* ---------- Funções auxiliares ---------- */

function aoClicar(id, executar) {
  buscar(id).addEventListener('click', executar);
}

/** "Classic" ou, depois da escolha, "Classic, Pistoleiro". */
function nomearClasse({ classe, trilha }) {
  return trilha ? `${classe.nome}, ${trilha.nome}` : classe.nome;
}

function descreverNivel(melhoria, jogador, semLimite) {
  if (!Number.isFinite(melhoria.nivelMaximo)) return 'Uso imediato'; // Água benta

  const proximoNivel = jogador.obterNivelDaMelhoria(melhoria.id) + 1;
  if (semLimite) return `Nível ${proximoNivel}, sem limite`;
  const chegaAoMaximo = proximoNivel === melhoria.nivelMaximo ? ' (MÁXIMO)' : '';
  return `Nível ${proximoNivel} de ${melhoria.nivelMaximo}${chegaAoMaximo}`;
}

/** Só mexe na página quando o texto muda, o que é bem mais leve. */
function escrever(id, valor) {
  const elemento = buscar(id);
  const texto = String(valor);
  if (elemento.textContent !== texto) elemento.textContent = texto;
}

function preencherBarra(id, proporcao) {
  buscar(id).style.width = `${Math.min(1, proporcao) * 100}%`;
}

function criarElemento(etiqueta, texto) {
  const elemento = document.createElement(etiqueta);
  elemento.textContent = texto;
  return elemento;
}

/** Retrato, nome, arma, descrição e barras, comparadas à maior de todas as classes. */
function criarCartaDeClasse(classe) {
  const atributos = [
    { nome: 'Vida', obterValor: ({ vida }) => vida },
    { nome: 'Velocidade', obterValor: ({ velocidade }) => velocidade },
    // Dano por segundo: compara de forma justa golpes lentos e rápidos.
    { nome: 'Dano/s', obterValor: ({ dano, ataquesPorSegundo }) => dano * ataquesPorSegundo },
    { nome: 'Alcance', obterValor: calcularAlcance },
  ];

  const carta = document.createElement('article');
  carta.className = 'carta-de-classe';
  carta.append(
    criarRetrato(classe.id),
    criarElemento('h3', classe.nome),
    criarElemento('small', classe.arma),
    criarElemento('p', classe.descricao),
    ...atributos.map(({ nome, obterValor }) => {
      const maiorValor = Math.max(...CLASSES.map(obterValor));
      return criarBarraDeAtributo(nome, obterValor(classe) / maiorValor);
    }),
  );
  return carta;
}

function criarBarraDeAtributo(nome, proporcao) {
  const atributo = criarElemento('span', nome);
  atributo.className = 'atributo';
  const barra = criarElemento('i', '');
  barra.style.setProperty('--proporcao', `${Math.round(proporcao * 100)}%`);
  atributo.append(barra);
  return atributo;
}
