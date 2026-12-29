/**
 * QUEDAS: o que cai no chão quando um inimigo morre, ou quando um Zumbi perde um
 * braço. É só visual.
 *
 * O inimigo sai da partida no instante em que morre, como sempre: não fere, não
 * bloqueia e não conta para a rodada. O que fica no lugar dele é uma Queda.
 */

import { RESTOS } from '../configuracao.js';
import { limitar } from '../mapa.js';

const DURACAO_PADRAO = 0.75;
/** Em segundos. Só para quem não usa a padrão. */
const DURACOES = {
  coveiro: { morrer: 1.5 },
  guardiao: { morrer: 1.7 },
  carrasco: { morrer: 1.8 },
  vulto: { morrer: 1.5 },
  incensario: { morrer: 1.9 },
  sineiro: { morrer: 1.4 },
  zumbi: { morrer: 1.15, virarPo: 1, perderBraco1: 0.45, perderBraco2: 0.45 },
};

const PARTE_SUMINDO = 0.55; // do tempo no chão, quanto é gasto desaparecendo

export class Queda {
  /** "animacao" é o nome dela no desenho do inimigo (pasta desenho/). */
  constructor(inimigo, animacao = 'morrer') {
    this.animacao = animacao;
    this.duracao = DURACOES[inimigo.tipo]?.[animacao] ?? DURACAO_PADRAO;
    this.membrosPerdidos = inimigo.membrosPerdidos; // só o Zumbi tem
    this.tipo = inimigo.tipo;
    this.x = inimigo.x;
    this.y = inimigo.y;
    this.angulo = inimigo.angulo;
    this.ehVeterano = inimigo.ehVeterano;
    this.progresso = 0; // da queda: 0 = acabou de morrer, 1 = já está no chão
    this.descanso = 0; // do tempo no chão: 0 = acabou de cair, 1 = sumiu
    this.ativo = true;
  }

  /**
   * A queda dura sempre o mesmo. O descanso é recalculado a cada passo: se a
   * tela encher de inimigos, até os restos que já estavam no chão se apressam.
   */
  atualizar(dt, inimigosVivos) {
    if (this.progresso < 1) {
      this.progresso = Math.min(1, this.progresso + dt / this.duracao);
      return;
    }
    this.descanso += dt / calcularTempoNoChao(inimigosVivos);
    this.ativo = this.descanso < 1;
  }

  obterOpacidade() {
    return limitar((1 - this.descanso) / PARTE_SUMINDO, 0, 1);
  }
}

function calcularTempoNoChao(inimigosVivos) {
  const { poucosInimigos, muitosInimigos, tempoComPoucos, tempoComMuitos } = RESTOS;
  const lotacao = (inimigosVivos - poucosInimigos) / (muitosInimigos - poucosInimigos);
  return tempoComPoucos + (tempoComMuitos - tempoComPoucos) * limitar(lotacao, 0, 1);
}
