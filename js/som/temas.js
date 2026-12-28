/**
 * TEMAS: as regras musicais de cada lugar.
 *
 * Aqui não há melodias prontas. Cada tema diz a escala, o andamento e os
 * instrumentos, e musica.js compõe a partir disso enquanto se joga.
 *
 *   tonica      frequência da nota principal, em Hz (73,4 é um Ré grave)
 *   escala      distância de cada nota até a tônica, em semitons. São modos
 *               usados na música medieval, mais sombrios que a escala maior.
 *   andamento   batidas por minuto
 *   batidas     quantas batidas tem um compasso
 *   acordes     caminhos possíveis, em graus da escala: um acorde a cada 2 compassos
 *   solista     quem toca a melodia (ver instrumentos.js)
 */

const MODOS = {
  DORICO: [0, 2, 3, 5, 7, 9, 10],
  EOLIO: [0, 2, 3, 5, 7, 8, 10],
  FRIGIO: [0, 1, 3, 5, 7, 8, 10],
};

export const TEMAS = {
  menu: {
    tonica: 73.42, // Ré
    escala: MODOS.DORICO,
    andamento: 54,
    batidas: 3,
    acordes: [
      [0, 6, 3, 0],
      [0, 2, 6, 0],
      [0, 3, 4, 0],
    ],
    solista: 'harpa',
  },

  /** Jardim ao luar: alaúde calmo, em três tempos. */
  claustro: {
    tonica: 73.42, // Ré
    escala: MODOS.DORICO,
    andamento: 66,
    batidas: 3,
    acordes: [
      [0, 6, 0, 3],
      [0, 2, 3, 6],
      [0, 4, 6, 0],
      [2, 6, 3, 0],
    ],
    solista: 'alaude',
  },

  /** Ossos e frio: flauta solitária em uma escala mais tensa. */
  cripta: {
    tonica: 65.41, // Dó
    escala: MODOS.FRIGIO,
    andamento: 58,
    batidas: 4,
    acordes: [
      [0, 1, 0, 6],
      [0, 5, 1, 0],
      [0, 3, 1, 0],
      [5, 6, 1, 0],
    ],
    solista: 'flauta',
  },

  /** Capela vermelha: viela de arco, mais pesada e marcada. */
  capela: {
    tonica: 82.41, // Mi
    escala: MODOS.EOLIO,
    andamento: 72,
    batidas: 4,
    acordes: [
      [0, 5, 6, 0],
      [0, 3, 5, 4],
      [0, 6, 5, 6],
      [5, 6, 0, 0],
    ],
    solista: 'viela',
  },
};

/**
 * Frequência de uma nota do tema. "grau" conta os degraus da escala a partir
 * da tônica; passar do último degrau continua na oitava seguinte.
 */
export function calcularNota({ tonica, escala }, grau, oitava = 0) {
  const oitavasDoGrau = Math.floor(grau / escala.length);
  const posicao = grau - oitavasDoGrau * escala.length;
  const semitons = escala[posicao] + 12 * (oitavasDoGrau + oitava);
  return tonica * 2 ** (semitons / 12);
}
