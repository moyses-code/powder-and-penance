/**
 * PARTÍCULAS: pedacinhos que saltam nos impactos. São só visuais.
 */

const ATRITO = 5;

class Particula {
  constructor(x, y, cor) {
    const angulo = Math.random() * Math.PI * 2;
    const velocidade = 20 + Math.random() * 70;

    this.x = x;
    this.y = y;
    this.cor = cor;
    this.velocidadeX = Math.cos(angulo) * velocidade;
    this.velocidadeY = Math.sin(angulo) * velocidade;
    this.tamanho = Math.random() < 0.5 ? 1 : 2;
    this.tempoRestante = 0.2 + Math.random() * 0.35;
    this.ativo = true;
  }

  atualizar(dt) {
    const freio = Math.max(0, 1 - ATRITO * dt);
    this.velocidadeX *= freio;
    this.velocidadeY *= freio;
    this.x += this.velocidadeX * dt;
    this.y += this.velocidadeY * dt;

    this.tempoRestante -= dt;
    this.ativo = this.tempoRestante > 0;
  }
}

export function criarParticulas(x, y, cor, quantidade) {
  return Array.from({ length: quantidade }, () => new Particula(x, y, cor));
}
