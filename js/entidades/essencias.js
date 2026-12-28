/**
 * ESSÊNCIAS: a experiência que os inimigos deixam ao cair.
 * Quando o jogador chega perto, elas voam até ele.
 */

const VELOCIDADE_INICIAL = 60;
const ACELERACAO = 420;

export class Essencia {
  constructor(x, y, valor) {
    this.x = x;
    this.y = y;
    this.valor = valor;
    this.velocidade = VELOCIDADE_INICIAL;
    this.foiAtraida = false;
    this.ativo = true;
  }

  atualizar(dt, jogo) {
    const { jogador } = jogo;
    const distanciaX = jogador.x - this.x;
    const distanciaY = jogador.y - this.y;
    const distancia = Math.hypot(distanciaX, distanciaY);

    if (distancia < jogador.alcanceDeColeta) this.foiAtraida = true;
    if (!this.foiAtraida) return;

    this.velocidade += ACELERACAO * dt;
    const avanco = this.velocidade * dt;

    if (distancia <= avanco + jogador.raio) {
      jogador.experiencia += this.valor;
      jogo.tocarSom('essencia', { x: this.x });
      this.ativo = false;
      return;
    }
    this.x += (distanciaX / distancia) * avanco;
    this.y += (distanciaY / distancia) * avanco;
  }
}
