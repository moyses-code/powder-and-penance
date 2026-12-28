/**
 * PROJÉTEIS: tiros do jogador e setas dos besteiros.
 */

import { pontoEstaEmParede } from '../mapa.js';

export class Projetil {
  constructor({
    x,
    y,
    angulo,
    velocidade,
    duracao,
    raio,
    dano,
    pertenceAoJogador,
    perfuracao = 0,
    ricochetes = 0,
  }) {
    this.x = x;
    this.y = y;
    this.velocidadeX = Math.cos(angulo) * velocidade;
    this.velocidadeY = Math.sin(angulo) * velocidade;
    this.tempoRestante = duracao;
    this.raio = raio;
    this.dano = dano;
    this.pertenceAoJogador = pertenceAoJogador;
    this.perfuracao = perfuracao;
    this.ricochetes = ricochetes;

    this.ativo = true;
    // Sem esta lista, um tiro perfurante feriria o mesmo inimigo a cada passo.
    this.inimigosAtingidos = new Set();
  }

  obterAngulo() {
    return Math.atan2(this.velocidadeY, this.velocidadeX);
  }

  atualizar(dt, jogo) {
    this.tempoRestante -= dt;
    if (this.tempoRestante <= 0) {
      this.ativo = false;
      return;
    }

    this.mover(dt, jogo);
    if (!this.ativo) return;

    if (this.pertenceAoJogador) {
      this.acertarInimigos(jogo);
    } else {
      this.acertarJogador(jogo);
    }
  }

  /**
   * Move um eixo de cada vez. Assim sabemos qual lado da parede foi atingido
   * e, no ricochete, invertemos só a velocidade daquele eixo.
   */
  mover(dt, jogo) {
    const novoX = this.x + this.velocidadeX * dt;
    if (pontoEstaEmParede(novoX, this.y)) {
      this.velocidadeX *= -1;
      this.baterNaParede(jogo);
    } else {
      this.x = novoX;
    }

    const novoY = this.y + this.velocidadeY * dt;
    if (pontoEstaEmParede(this.x, novoY)) {
      this.velocidadeY *= -1;
      this.baterNaParede(jogo);
    } else {
      this.y = novoY;
    }
  }

  baterNaParede(jogo) {
    jogo.soltarParticulas(this.x, this.y, '#aab39f', 2);
    if (this.ricochetes > 0) {
      this.ricochetes -= 1;
      // Depois de quicar, pode acertar de novo quem já foi atingido.
      this.inimigosAtingidos.clear();
    } else {
      this.ativo = false;
    }
  }

  acertarInimigos(jogo) {
    for (const inimigo of jogo.inimigos) {
      const podeAcertar = inimigo.ativo && !this.inimigosAtingidos.has(inimigo);
      if (!podeAcertar || !this.encostaEm(inimigo)) continue;

      inimigo.receberDano(this.dano, this.obterAngulo(), jogo);
      this.inimigosAtingidos.add(inimigo);

      if (this.perfuracao === 0) {
        this.ativo = false;
        return;
      }
      this.perfuracao -= 1;
    }
  }

  acertarJogador(jogo) {
    if (!this.encostaEm(jogo.jogador)) return;
    jogo.jogador.receberDano(this.dano, jogo);
    this.ativo = false;
  }

  encostaEm(corpo) {
    const distancia = Math.hypot(corpo.x - this.x, corpo.y - this.y);
    return distancia < corpo.raio + this.raio;
  }
}
