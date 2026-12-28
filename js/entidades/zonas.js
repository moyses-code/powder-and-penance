/**
 * ZONAS: áreas no chão que ferem o jogador.
 *
 * As zonas criadas pelo próprio jogador (buraco negro e chuva de flechas)
 * estão em habilidades.js, mas também ficam na lista jogo.zonas.
 */

import { temCaminhoLivre } from '../mapa.js';

/** Pedaço do rastro de fogo do Incensário. Fere enquanto o jogador pisa. */
export class Brasa {
  constructor({ x, y, raio, duracao, dano }) {
    this.tipo = 'brasa'; // escolhe o desenho no renderizador
    this.x = x;
    this.y = y;
    this.raio = raio;
    this.duracao = duracao;
    this.tempoRestante = duracao;
    this.dano = dano;
    this.ativo = true;
  }

  atualizar(dt, jogo) {
    this.tempoRestante -= dt;
    this.ativo = this.tempoRestante > 0;

    const { jogador } = jogo;
    // Só conta o centro do jogador: raspar na borda não machuca.
    const estaPisando = Math.hypot(jogador.x - this.x, jogador.y - this.y) < this.raio + 1;
    if (this.ativo && estaPisando) jogador.receberDano(this.dano, jogo);
  }
}

/** Anel que cresce a partir do golpe do Carrasco. Paredes e pilares o bloqueiam. */
export class OndaDeChoque {
  constructor({ x, y, alcance, velocidade, dano }) {
    this.tipo = 'onda';
    this.x = x;
    this.y = y;
    this.raio = 0;
    this.alcance = alcance;
    this.velocidade = velocidade;
    this.dano = dano;
    this.jaPassouPeloJogador = false;
    this.ativo = true;
  }

  atualizar(dt, jogo) {
    this.raio += this.velocidade * dt;
    this.ativo = this.raio < this.alcance;

    const { jogador } = jogo;
    const distancia = Math.hypot(jogador.x - this.x, jogador.y - this.y);
    if (this.jaPassouPeloJogador || this.raio < distancia - jogador.raio) return;

    // Cada onda tem uma única chance de acertar.
    this.jaPassouPeloJogador = true;
    if (temCaminhoLivre(this, jogador)) jogador.receberDano(this.dano, jogo);
  }
}
