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
    this.opacidade = 1;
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

/** Nuvem baixa que sobe devagar, cresce e some: os pés do Lanceiro na investida. */
class Poeira {
  constructor(x, y) {
    this.x = x + (Math.random() - 0.5) * 6;
    this.y = y;
    this.cor = Math.random() < 0.5 ? '#8f8a78' : '#b3ab92';
    this.tamanho = 1.5;
    this.duracao = 0.3 + Math.random() * 0.25;
    this.tempoRestante = this.duracao;
    this.opacidade = 0.7;
    this.ativo = true;
  }

  atualizar(dt) {
    this.y -= 14 * dt;
    this.tamanho += 9 * dt;
    this.tempoRestante -= dt;
    this.opacidade = 0.7 * Math.max(0, this.tempoRestante / this.duracao);
    this.ativo = this.tempoRestante > 0;
  }
}

export function criarPoeira(x, y) {
  return new Poeira(x, y);
}

export function criarParticulas(x, y, cor, quantidade) {
  return Array.from({ length: quantidade }, () => new Particula(x, y, cor));
}
