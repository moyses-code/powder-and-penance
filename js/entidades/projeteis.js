/**
 * PROJÉTEIS: balas, flechas e magias do jogador e setas dos besteiros.
 */

import { pontoEstaEmParede } from '../mapa.js';
import { acertarComTiro } from './efeitosDoTiro.js';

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
    raioDaExplosao = 0,
    aparencia = 'seta',
    empurrao,
    mao = null,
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
    this.raioDaExplosao = raioDaExplosao; // 0 = não explode
    this.aparencia = aparencia; // escolhe o desenho no renderizador
    this.empurrao = empurrao; // sem valor = o empurrão padrão (ver inimigoBase.js)
    this.mao = mao; // 'direita' ou 'esquerda', só para as duas pistolas do Pistoleiro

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
    jogo.tocarSom('tiroNaParede', { x: this.x });
    if (this.ricochetes > 0) {
      this.ricochetes -= 1;
      // Depois de quicar, pode acertar de novo quem já foi atingido.
      this.inimigosAtingidos.clear();
    } else {
      this.ativo = false;
      if (this.raioDaExplosao > 0) this.explodir(jogo);
    }
  }

  acertarInimigos(jogo) {
    for (const inimigo of jogo.inimigos) {
      const podeAcertar =
        inimigo.ativo && inimigo.podeSerFerido() && !this.inimigosAtingidos.has(inimigo);
      if (!podeAcertar || !this.encostaEm(inimigo)) continue;

      acertarComTiro(this, inimigo, jogo);
      this.inimigosAtingidos.add(inimigo);
      if (this.raioDaExplosao > 0) this.explodir(jogo);

      if (this.perfuracao === 0) {
        this.ativo = false;
        return;
      }
      this.perfuracao -= 1;
    }
  }

  /** Fere todos em volta, menos quem este projétil já feriu. */
  explodir(jogo) {
    jogo.soltarExplosao(this.x, this.y, this.raioDaExplosao);
    jogo.tocarSom('explosaoDeMagia', { x: this.x });

    for (const inimigo of jogo.inimigos) {
      const distancia = Math.hypot(inimigo.x - this.x, inimigo.y - this.y);
      const foiAlcancado = distancia - inimigo.raio <= this.raioDaExplosao;
      if (!inimigo.ativo || !inimigo.podeSerFerido()) continue;
      if (!foiAlcancado || this.inimigosAtingidos.has(inimigo)) continue;

      const angulo = Math.atan2(inimigo.y - this.y, inimigo.x - this.x);
      inimigo.receberDano(this.dano, angulo, jogo);
      this.inimigosAtingidos.add(inimigo);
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
