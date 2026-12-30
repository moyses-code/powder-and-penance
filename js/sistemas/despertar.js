/**
 * DESPERTAR: a cena que avisa que os inimigos ficaram mais fortes.
 *
 * Acontece uma vez por partida, na passagem para a rodada 26, ou antes, se todas
 * as melhorias da classe já estiverem no máximo. O jogo inteiro para durante a
 * cena, então ninguém se fere. Quando ela acontece e quanto os inimigos ganham:
 * reforcarInimigos(), em rodadas.js, com os números de DESPERTAR.
 *
 * Ela tem duas partes:
 *  1. CAMINHADA: as faixas fecham e o jogador anda até o centro da sala.
 *  2. CENTRO: ele para e tudo escurece, em silêncio. Acende um par de olhos, depois
 *     outro, e em pouco tempo eles tomam a tela. Só então a câmera se aproxima
 *     dele, e a frase cai junto com o sino.
 *
 * Aqui ficam o tempo da cena e a caminhada. Quem a mostra:
 *  - a arena escura e os olhos: desenho/despertar.js
 *  - as faixas pretas e a frase: interface.js
 */

import { ALTURA_ARENA, ARENA, DESPERTAR, LARGURA_ARENA } from '../configuracao.js';
import { converterParaBloco } from '../mapa.js';
import { CampoDeNavegacao } from '../navegacao.js';

/** O centro é sempre livre em todos os mapas (ver mapas.js). */
const CENTRO = { x: LARGURA_ARENA / 2, y: ALTURA_ARENA / 2 };

/* Caminhada: segundos desde o começo da cena. */
const TEMPO_FECHANDO = 0.9; // as faixas entram
const PENUMBRA = 0.55; // até onde a arena escurece enquanto ele anda
const VELOCIDADE_DO_PASSO = 62; // da porta ao centro, leva cerca de 1,8 segundo
const DURACAO_DESEJADA = 2.4; // de mais longe que a porta, ele aperta o passo
const DURACAO_LIMITE = 4; // garantia de que a cena nunca fica presa na caminhada

/* Centro: segundos desde a chegada. */
const TEMPO_APAGANDO = 0.5; // da penumbra à escuridão
const PRIMEIROS_OLHOS = [0.5, 1]; // um par em cada instante; antes, só silêncio
const INICIO_DA_MULTIDAO = 1.4;
const FIM_DA_MULTIDAO = 2.5;
const INICIO_DO_ZOOM = 2.6;
const FIM_DO_ZOOM = 3.4;
const INICIO_DA_FRASE = 3.55; // junto com o sino
const TEMPO_DA_FRASE_SURGINDO = 0.12; // curto, para ela cair como uma pancada
const DURACAO_DO_IMPACTO = 0.6;
const TEMPO_ABRINDO = 0.5;
const TREMOR = 0.8;

/* Câmera: 0.6 = 60% mais perto. */
const APROXIMACAO = 0.6;
const APROXIMACAO_DO_IMPACTO = 0.12; // um tranco, que se desfaz logo

export class Despertar {
  constructor() {
    this.tempo = 0;
    this.tempoNoCentro = null; // null enquanto ele ainda está andando
    this.navegacao = null; // o caminho até o centro
    this.velocidade = VELOCIDADE_DO_PASSO;
  }

  terminou() {
    return this.estaNoCentro() && this.tempoNoCentro >= DESPERTAR.duracaoNoCentro;
  }

  estaNoCentro() {
    return this.tempoNoCentro !== null;
  }

  atualizar(dt, jogo) {
    if (!this.navegacao) this.planejarCaminhada(jogo.jogador);

    this.tempo += dt;
    // O mapa novo começa em tela preta, e precisa clarear também durante a cena.
    jogo.escurecimento = Math.max(0, jogo.escurecimento - dt);
    jogo.tremorDeTela = Math.max(0, jogo.tremorDeTela - dt);

    if (this.estaNoCentro()) this.atualizarNoCentro(dt, jogo);
    else this.atualizarCaminhada(dt, jogo);
  }

  /* ==================== CAMINHADA ==================== */

  /** Só no primeiro passo da cena, quando o jogador já está no mapa novo. */
  planejarCaminhada(jogador) {
    jogador.prepararParaACena();
    this.navegacao = new CampoDeNavegacao();
    this.navegacao.atualizar(CENTRO);

    const linha = converterParaBloco(jogador.y);
    const coluna = converterParaBloco(jogador.x);
    const blocosAteOCentro = this.navegacao.distancias[linha][coluna];
    const distancia = blocosAteOCentro * ARENA.tamanhoBloco;
    this.velocidade = Math.max(VELOCIDADE_DO_PASSO, distancia / DURACAO_DESEJADA);
  }

  atualizarCaminhada(dt, jogo) {
    const { jogador } = jogo;
    jogo.camera.atualizar(dt, jogo); // desfaz o zoom, se havia um poder em uso
    jogador.andarSozinho(CENTRO, this.velocidade, this.navegacao, dt);
    if (this.tempo >= DURACAO_LIMITE) jogador.irParaOCentro();

    const chegou = jogador.x === CENTRO.x && jogador.y === CENTRO.y;
    // Quem já estava perto do centro espera as faixas terminarem de fechar.
    if (!chegou || this.tempo < TEMPO_FECHANDO) return;
    jogador.estaAndando = false;
    this.tempoNoCentro = 0;
  }

  /* ==================== CENTRO ==================== */

  atualizarNoCentro(dt, jogo) {
    this.tempoNoCentro += dt;
    jogo.camera.enquadrar(jogo.jogador, this.obterZoom());

    if (this.acabouDePassarPor(PRIMEIROS_OLHOS[0], dt)) jogo.tocarSom('olhosSeAcendem');
    if (this.acabouDePassarPor(INICIO_DA_FRASE, dt)) {
      jogo.tocarSom('condenadosDespertam');
      jogo.tremorDeTela = TREMOR;
    }
  }

  /** Verdadeiro em um único passo: aquele em que a cena cruza o instante. */
  acabouDePassarPor(instante, dt) {
    return this.tempoNoCentro >= instante && this.tempoNoCentro - dt < instante;
  }

  obterZoom() {
    const avanco = (this.tempoNoCentro - INICIO_DO_ZOOM) / (FIM_DO_ZOOM - INICIO_DO_ZOOM);
    const tranco = APROXIMACAO_DO_IMPACTO * this.obterImpacto();
    return 1 + (APROXIMACAO * suavizar(avanco) + tranco) * this.obterPermanencia();
  }

  /* ==================== O QUE APARECE NA TELA ==================== */

  /** De 0 (sem faixas) a 1 (faixas fechadas). */
  obterFechamento() {
    return suavizar(this.tempo / TEMPO_FECHANDO) * this.obterPermanencia();
  }

  /** De 0 (arena com a luz normal) a 1 (escura). */
  obterEscuridao() {
    const penumbra = PENUMBRA * suavizar(this.tempo / TEMPO_FECHANDO);
    if (!this.estaNoCentro()) return penumbra;
    const restante = (1 - PENUMBRA) * suavizar(this.tempoNoCentro / TEMPO_APAGANDO);
    return (penumbra + restante) * this.obterPermanencia();
  }

  /** De 0 a 1. "indice" é a posição do par na fila: 0 é o primeiro a acender. */
  obterForcaDosOlhos(indice, total) {
    if (!this.estaNoCentro()) return 0;
    const DURACAO_ACENDENDO = 0.2;
    const inicio = PRIMEIROS_OLHOS[indice] ?? calcularInicioNaMultidao(indice, total);
    return suavizar((this.tempoNoCentro - inicio) / DURACAO_ACENDENDO) * this.obterPermanencia();
  }

  /** De 0 (invisível) a 1. */
  obterForcaDaFrase() {
    if (!this.estaNoCentro()) return 0;
    const surgindo = (this.tempoNoCentro - INICIO_DA_FRASE) / TEMPO_DA_FRASE_SURGINDO;
    return suavizar(surgindo) * this.obterPermanencia();
  }

  /** Vale 1 quando a frase cai e volta a 0 em seguida. É o clarão e o tranco. */
  obterImpacto() {
    if (!this.estaNoCentro() || this.tempoNoCentro < INICIO_DA_FRASE) return 0;
    const passado = (this.tempoNoCentro - INICIO_DA_FRASE) / DURACAO_DO_IMPACTO;
    return Math.max(0, 1 - passado) ** 2;
  }

  /** Fica em 1 durante a cena e cai a 0 no fim, quando tudo se desfaz junto. */
  obterPermanencia() {
    if (!this.estaNoCentro()) return 1;
    return suavizar((DESPERTAR.duracaoNoCentro - this.tempoNoCentro) / TEMPO_ABRINDO);
  }
}

/**
 * A quantidade de olhos dobra em intervalos iguais: 2, 4, 8, 16... É por isso que
 * começa devagar e, de repente, eles estão por toda parte.
 */
function calcularInicioNaMultidao(indice, total) {
  const primeiros = PRIMEIROS_OLHOS.length;
  const avanco = Math.log(indice / primeiros) / Math.log(total / primeiros); // de 0 a 1
  return INICIO_DA_MULTIDAO + avanco * (FIM_DA_MULTIDAO - INICIO_DA_MULTIDAO);
}

/** Limita entre 0 e 1 e tira a parada brusca no começo e no fim. */
function suavizar(valor) {
  const limitado = Math.min(1, Math.max(0, valor));
  return limitado * limitado * (3 - 2 * limitado);
}
