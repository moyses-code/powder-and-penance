/**
 * DESENHO DO DESPERTAR: a arena escurece e olhos se acendem em volta do jogador.
 * O tempo da cena está em sistemas/despertar.js.
 */

import { ALTURA_ARENA, LARGURA_ARENA } from '../configuracao.js';
import { limitar } from '../mapa.js';
import { desenharBrilho } from './atmosfera.js';
import { criarSorteador, pintar } from './pincel.js';

const QUANTIDADE_DE_OLHOS = 34;
const COR_DOS_OLHOS = '#ff4a2e';
const MEIO_DOS_OLHOS = '#ffd9a0';
const ESCURIDAO_MAXIMA = 0.9;

/**
 * Lugar de cada par de olhos em relação ao jogador, em três anéis, do mais longe
 * ao mais perto: assim o cerco parece se fechar.
 */
const OLHOS = criarOlhos();

function criarOlhos() {
  const sortear = criarSorteador(1307);
  const ANEIS = [200, 145, 95];
  return Array.from({ length: QUANTIDADE_DE_OLHOS }, (_, indice) => {
    const ordem = indice / (QUANTIDADE_DE_OLHOS - 1);
    const anel = ANEIS[Math.min(ANEIS.length - 1, Math.floor(ordem * ANEIS.length))];
    const angulo = indice * 2.4 + sortear() * 0.5; // 2.4 espalha sem formar fila
    const distancia = anel + (sortear() - 0.5) * 34;
    return {
      ordem,
      x: Math.cos(angulo) * distancia,
      y: Math.sin(angulo) * distancia * 0.62, // a arena é mais larga que alta
      tamanho: 1 + sortear() * 0.8,
    };
  });
}

export function desenharDespertar(contexto, area, { despertar, jogador }) {
  const escuridao = despertar.obterFechamento() * ESCURIDAO_MAXIMA;
  pintar(contexto, `rgb(5 3 7 / ${escuridao * 100}%)`, area.x, area.y, area.largura, area.altura);

  for (const olho of OLHOS) {
    const forca = despertar.obterForcaDosOlhos(olho.ordem);
    // Perto da parede, o par é trazido para dentro da arena.
    const x = limitar(jogador.x + olho.x, 22, LARGURA_ARENA - 22);
    const y = limitar(jogador.y + olho.y, 24, ALTURA_ARENA - 30);
    if (forca > 0) desenharParDeOlhos(contexto, x, y, olho.tamanho, forca);
  }
}

function desenharParDeOlhos(contexto, x, y, tamanho, forca) {
  // Dois brilhos: um largo e fraco, e um forte só junto dos olhos.
  desenharBrilho(contexto, COR_DOS_OLHOS, x, y, 15 * tamanho, 0.16 * forca);
  desenharBrilho(contexto, COR_DOS_OLHOS, x, y, 7 * tamanho, 0.4 * forca);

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
