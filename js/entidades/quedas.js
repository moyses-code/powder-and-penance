/**
 * QUEDAS: a animação de morte de um inimigo. É só visual.
 *
 * O inimigo sai da partida no instante em que morre, como sempre: não fere, não
 * bloqueia e não conta para a rodada. O que fica no lugar dele é uma Queda.
 */

import { RESTOS } from '../configuracao.js';
import { limitar } from '../mapa.js';

const DURACAO_DA_QUEDA = 0.75;
const PARTE_SUMINDO = 0.55; // do tempo no chão, quanto é gasto desaparecendo

export class Queda {
  constructor(inimigo) {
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
      this.progresso = Math.min(1, this.progresso + dt / DURACAO_DA_QUEDA);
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
