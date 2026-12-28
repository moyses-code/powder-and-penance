/**
 * QUEDAS: a animação de morte de um inimigo. É só visual.
 *
 * O inimigo sai da partida no instante em que morre, como sempre: não fere, não
 * bloqueia e não conta para a rodada. O que fica no lugar dele é uma Queda.
 */

export const DURACAO_DA_QUEDA = 0.75;
const TEMPO_NO_CHAO = 0.9;
const TEMPO_SUMINDO = 0.5; // a parte final do tempo no chão

export class Queda {
  constructor(inimigo) {
    this.tipo = inimigo.tipo;
    this.x = inimigo.x;
    this.y = inimigo.y;
    this.angulo = inimigo.angulo;
    this.ehVeterano = inimigo.ehVeterano;
    this.tempoRestante = DURACAO_DA_QUEDA + TEMPO_NO_CHAO;
    this.ativo = true;
  }

  atualizar(dt) {
    this.tempoRestante -= dt;
    this.ativo = this.tempoRestante > 0;
  }

  /** De 0 (acabou de morrer) a 1 (já está no chão). */
  obterProgresso() {
    return Math.min(1, 1 - (this.tempoRestante - TEMPO_NO_CHAO) / DURACAO_DA_QUEDA);
  }

  obterOpacidade() {
    return Math.min(1, this.tempoRestante / TEMPO_SUMINDO);
  }
}
