/**
 * CÂMERA: que parte da arena aparece na tela.
 *
 * Quase sempre mostra a arena inteira (zoom 1). No Passo Relâmpago ela se
 * aproxima e segue o jogador, até a borda da tela ficar logo depois do alcance
 * do poder. Assim todo inimigo que pode ser atingido continua visível.
 *
 * O renderizador usa a câmera para desenhar e a entrada, para saber em que
 * ponto da arena o mouse está.
 */

import {
  ALTURA_ARENA,
  ALTURA_DA_FACHADA,
  ALTURA_VISIVEL,
  CAMERA,
  LARGURA_ARENA,
} from './configuracao.js';
import { limitar } from './mapa.js';

const CENTRO_DA_ARENA = {
  x: LARGURA_ARENA / 2,
  y: ALTURA_ARENA - ALTURA_VISIVEL / 2, // conta a fachada, que fica acima do zero
};

/** Quem pediu menos movimento ao sistema operacional joga sem o zoom. */
const evitaMovimento = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');

export class Camera {
  constructor() {
    this.zoom = 1;
    this.centro = { ...CENTRO_DA_ARENA };
  }

  estaAproximada() {
    return this.zoom > 1;
  }

  atualizar(dt, { jogador }) {
    const alcance = jogador.habilidadeEmUso?.alcanceDoZoom;
    const deveAproximar = alcance !== undefined && !evitaMovimento?.matches;
    if (!deveAproximar && !this.estaAproximada()) return;

    const zoomDesejado = deveAproximar
      ? ALTURA_VISIVEL / (2 * (alcance + CAMERA.margemDoAlcance))
      : 1;
    const rapidez = deveAproximar ? CAMERA.rapidezAoAproximar : CAMERA.rapidezAoAfastar;
    this.zoom += (zoomDesejado - this.zoom) * calcularAvanco(rapidez, dt);
    // A aproximação suave nunca chega exatamente ao fim, então encerramos aqui.
    if (!deveAproximar && this.zoom < 1.005) this.zoom = 1;

    const avanco = calcularAvanco(CAMERA.rapidezAoSeguir, dt);
    this.centro.x += (jogador.x - this.centro.x) * avanco;
    this.centro.y += (jogador.y - this.centro.y) * avanco;
    this.manterDentroDaArena();
  }

  /** Para a cena do despertar, que decide sozinha quanto aproximar. */
  enquadrar({ x, y }, zoom) {
    if (evitaMovimento?.matches) return;
    this.zoom = zoom;
    this.centro = { x, y };
    this.manterDentroDaArena();
  }

  /** Sem isto, perto das paredes apareceria o vazio fora do mapa. */
  manterDentroDaArena() {
    const metadeDaLargura = LARGURA_ARENA / this.zoom / 2;
    const metadeDaAltura = ALTURA_VISIVEL / this.zoom / 2;
    this.centro.x = limitar(this.centro.x, metadeDaLargura, LARGURA_ARENA - metadeDaLargura);
    this.centro.y = limitar(
      this.centro.y,
      metadeDaAltura - ALTURA_DA_FACHADA,
      ALTURA_ARENA - metadeDaAltura,
    );
  }

  /** Ponto da arena que está no canto de cima, à esquerda, da tela. */
  obterCanto() {
    return {
      x: this.centro.x - LARGURA_ARENA / this.zoom / 2,
      y: this.centro.y - ALTURA_VISIVEL / this.zoom / 2,
    };
  }

  /** "x" e "y" vão de 0 a 1: 0 é o começo da tela e 1 é o fim. */
  converterParaArena({ x, y }) {
    const canto = this.obterCanto();
    return {
      x: canto.x + (x * LARGURA_ARENA) / this.zoom,
      y: canto.y + (y * ALTURA_VISIVEL) / this.zoom,
    };
  }
}

/** Parte do caminho a andar neste passo. Começa rápido e termina devagar. */
function calcularAvanco(rapidez, dt) {
  return 1 - Math.exp(-rapidez * dt);
}
