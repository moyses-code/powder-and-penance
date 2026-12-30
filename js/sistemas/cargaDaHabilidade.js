/**
 * CARGA DA HABILIDADE: a barra que enche a cada inimigo derrotado.
 *
 * A carga é guardada como proporção, de 0 (vazia) a 1 (cheia), e não como
 * quantidade de mortes. Assim, quando a rodada muda e passa a exigir mais
 * mortes, uma barra que já estava cheia continua cheia.
 */

import { CARGA, INVOCADOS } from '../configuracao.js';

export class CargaDaHabilidade {
  constructor({ mortesParaCarregar, cargaPorMorteDaHabilidade = 0 }) {
    this.mortesParaCarregar = mortesParaCarregar; // na rodada 1
    this.cargaPorMorteDaHabilidade = cargaPorMorteDaHabilidade;
    this.bonusDeCarga = 0; // melhoria Prece breve: 0.15 = cada morte vale 15% mais
    this.proporcao = 0;
  }

  estaCheia() {
    return this.proporcao >= 1;
  }

  esvaziar() {
    this.proporcao = 0;
  }

  /** Cada rodada pede um pouco mais, porque também traz mais inimigos. */
  calcularMortesNecessarias(rodada) {
    return Math.ceil(this.mortesParaCarregar * (1 + CARGA.aumentoPorRodada * (rodada - 1)));
  }

  /**
   * Uma morte comum vale 1. As causadas pela própria habilidade valem menos
   * (ou nada), senão ela se recarregaria sozinha e nunca pararia.
   */
  contarMorte(inimigo, rodada, foiPelaHabilidade) {
    // Zumbis não contam: valeria a pena deixar o Coveiro vivo.
    if (INVOCADOS[inimigo.tipo]) return;

    const valor = foiPelaHabilidade ? this.cargaPorMorteDaHabilidade : 1;
    const acrescimo = (valor * (1 + this.bonusDeCarga)) / this.calcularMortesNecessarias(rodada);
    this.proporcao += acrescimo;
    // Somar 12 vezes 1/12 pode dar 0,99999 em vez de 1. Sem isto, a barra
    // ficaria em 99% e pediria um inimigo a mais.
    const QUASE_CHEIA = 0.9999;
    if (this.proporcao >= QUASE_CHEIA) this.proporcao = 1;
  }
}
