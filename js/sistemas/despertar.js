/**
 * DESPERTAR: a cena que avisa que os inimigos ficaram mais fortes.
 *
 * Acontece uma vez por partida, na passagem para a rodada 26, ou antes, se todas
 * as melhorias da classe já estiverem no máximo. O jogo inteiro para durante a
 * cena, então ninguém se fere. Quando ela acontece e quanto os inimigos ganham:
 * reforcarInimigos(), em rodadas.js, com os números de DESPERTAR.
 *
 * Aqui fica só o tempo da cena. Quem a mostra:
 *  - a arena escura e os olhos: desenho/despertar.js
 *  - as faixas pretas e a frase: interface.js
 */

import { DESPERTAR } from '../configuracao.js';

/** Momentos da cena, em segundos. */
const TEMPO_FECHANDO = 0.6; // as faixas entram e a arena escurece
const TEMPO_ABRINDO = 0.5;
const INICIO_DOS_OLHOS = 0.5;
const FIM_DOS_OLHOS = 1.7; // os olhos se acendem aos poucos entre os dois
const INICIO_DA_FRASE = 1.5; // junto com a segunda badalada
const TEMPO_DA_FRASE_SURGINDO = 0.25;
const TREMOR = 0.5;

export class Despertar {
  constructor() {
    this.tempo = 0;
    this.jaTremeu = false;
  }

  terminou() {
    return this.tempo >= DESPERTAR.duracaoDaCena;
  }

  atualizar(dt, jogo) {
    this.tempo += dt;
    // O mapa novo começa em tela preta, e precisa clarear também durante a cena.
    jogo.escurecimento = Math.max(0, jogo.escurecimento - dt);
    jogo.tremorDeTela = Math.max(0, jogo.tremorDeTela - dt);

    if (this.tempo >= INICIO_DA_FRASE && !this.jaTremeu) {
      this.jaTremeu = true;
      jogo.tremorDeTela = TREMOR;
    }
  }

  /** De 0 (jogo normal) a 1 (faixas fechadas e arena escura). */
  obterFechamento() {
    const entrando = this.tempo / TEMPO_FECHANDO;
    const saindo = (DESPERTAR.duracaoDaCena - this.tempo) / TEMPO_ABRINDO;
    return suavizar(Math.min(entrando, saindo));
  }

  /** De 0 a 1. "ordem" vai de 0 (primeiro par a acender) a 1 (último). */
  obterForcaDosOlhos(ordem) {
    const DURACAO_ACENDENDO = 0.2;
    const inicio = INICIO_DOS_OLHOS + ordem * (FIM_DOS_OLHOS - INICIO_DOS_OLHOS);
    return suavizar((this.tempo - inicio) / DURACAO_ACENDENDO) * this.obterFechamento();
  }

  /** De 0 (invisível) a 1. */
  obterForcaDaFrase() {
    const surgindo = (this.tempo - INICIO_DA_FRASE) / TEMPO_DA_FRASE_SURGINDO;
    return suavizar(surgindo) * this.obterFechamento();
  }
}

/** Limita entre 0 e 1 e tira a parada brusca no começo e no fim. */
function suavizar(valor) {
  const limitado = Math.min(1, Math.max(0, valor));
  return limitado * limitado * (3 - 2 * limitado);
}
