/**
 * DESENHO DO DESPERTAR: a arena escurece e olhos se acendem em volta do jogador.
 * O tempo da cena está em sistemas/despertar.js.
 */

import {
  ALTURA_ARENA,
  ALTURA_DA_FACHADA,
  ALTURA_VISIVEL,
  LARGURA_ARENA,
} from '../configuracao.js';
import { desenharBrilho } from './atmosfera.js';
import { criarSorteador, pintar } from './pincel.js';

const QUANTIDADE_DE_OLHOS = 420;
const COR_DOS_OLHOS = '#ff4a2e';
const MEIO_DOS_OLHOS = '#ffd9a0';
const ESCURIDAO_MAXIMA = 0.93;
const FORCA_DO_CLARAO = 0.4; // o vermelho que toma a tela quando a frase cai

/** Em que ponto da arena fica cada par, na ordem em que se acendem. */
const OLHOS = criarOlhos();

function criarOlhos() {
  const sortear = criarSorteador(1307);
  // Os dois primeiros ficam sozinhos por um tempo, então têm lugar certo: um de
  // cada lado do jogador, que está no centro.
  const olhos = [
    { x: 138, y: 118, tamanho: 1.5 },
    { x: 352, y: 158, tamanho: 1.6 },
  ];
  while (olhos.length < QUANTIDADE_DE_OLHOS) {
    olhos.push({ ...escolherLugarVazio(olhos, sortear), tamanho: 0.65 + sortear() * 0.7 });
  }
  return olhos;
}

/**
 * Sorteia alguns lugares e fica com o mais afastado dos olhos que já existem.
 * Assim eles se espalham por igual, sejam 10 ou 400, e nenhum cobre o outro.
 */
function escolherLugarVazio(olhos, sortear) {
  const TENTATIVAS = 20;
  const DISTANCIA_DO_JOGADOR = 54; // o vazio que deixa o personagem sozinho no meio
  const MEIO_DO_CORPO = 8; // a posição do jogador fica nos pés; o vazio, em volta do corpo
  const centro = { x: LARGURA_ARENA / 2, y: ALTURA_ARENA / 2 - MEIO_DO_CORPO };
  let melhor = null;
  let maiorFolga = -Infinity;

  for (let i = 0; i < TENTATIVAS; i++) {
    const lugar = {
      x: 8 + sortear() * (LARGURA_ARENA - 16),
      y: 8 - ALTURA_DA_FACHADA + sortear() * (ALTURA_VISIVEL - 16),
    };
    if (Math.hypot(lugar.x - centro.x, lugar.y - centro.y) < DISTANCIA_DO_JOGADOR) continue;
    const folga = Math.min(...olhos.map((olho) => medirFolga(lugar, olho)));
    if (folga <= maiorFolga) continue;
    maiorFolga = folga;
    melhor = lugar;
  }
  return melhor ?? { x: 8, y: 8 };
}

/** Um par é largo e baixo: lado a lado precisa de mais espaço que um sobre o outro. */
function medirFolga(a, b) {
  const PESO_DA_LARGURA = 0.55;
  return Math.hypot((a.x - b.x) * PESO_DA_LARGURA, a.y - b.y);
}

export function desenharDespertar(contexto, area, { despertar }) {
  const escuridao = despertar.obterEscuridao() * ESCURIDAO_MAXIMA;
  const impacto = despertar.obterImpacto();
  cobrirTela(contexto, area, `rgb(5 3 7 / ${escuridao * 100}%)`);
  cobrirTela(contexto, area, `rgb(150 22 10 / ${impacto * FORCA_DO_CLARAO * 100}%)`);

  OLHOS.forEach(({ x, y, tamanho }, indice) => {
    const forca = despertar.obterForcaDosOlhos(indice, OLHOS.length);
    // No impacto, todos se arregalam ao mesmo tempo.
    if (forca > 0) desenharParDeOlhos(contexto, x, y, tamanho * (1 + 0.4 * impacto), forca);
  });
}

function cobrirTela(contexto, { x, y, largura, altura }, cor) {
  const SOBRA = 8; // cobre também a borda que o tremor da tela descobre
  pintar(contexto, cor, x - SOBRA, y - SOBRA, largura + SOBRA * 2, altura + SOBRA * 2);
}

function desenharParDeOlhos(contexto, x, y, tamanho, forca) {
  desenharBrilho(contexto, COR_DOS_OLHOS, x, y, 9 * tamanho, 0.36 * forca);

  contexto.globalAlpha = forca;
  // Começam como um risco e se abrem.
  const altura = 1.7 * tamanho * forca;
  for (const lado of [-1, 1]) {
    const centro = x + lado * 2.6 * tamanho;
    pintar(contexto, COR_DOS_OLHOS, centro - 1.2 * tamanho, y - altura / 2, 2.4 * tamanho, altura);
    pintar(contexto, MEIO_DOS_OLHOS, centro - 0.5 * tamanho, y - altura / 4, tamanho, altura / 2);
  }
  contexto.globalAlpha = 1;
}
