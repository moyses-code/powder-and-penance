/**
 * DESENHO SIMPLES DOS INIMIGOS AVANÇADOS (rodada 6 em diante). Só o Sineiro ainda
 * é assim; os outros têm animações completas e ficam na pasta avancados/.
 *
 * Mesmas regras de sprites.js: formas empilhadas do fundo para a frente, todos
 * olhando para a direita, em 48 x 54, com os pés em y = 51.
 */

import { circulo, formar, pintar } from './pincel.js';

/** Onde fica o brilho dos olhos, a partir do canto do sprite. */
export const OLHOS_DOS_AVANCADOS = {
  sineiro: { x: 38, y: 24 },
};

/** Monge corcunda, dobrado sob um sino de bronze maior que ele. */
function desenharSineiro(contexto, passo) {
  const habito = '#4a3a2c';
  const habitoClaro = '#6a543c';
  const bronze = '#a87a34';
  const bronzeClaro = '#dcb060';

  // Pernas curtas
  formar(contexto, '#9b8a6a', [
    [21 + passo * 2, 44],
    [25 + passo * 2, 44],
    [26 + passo * 3, 51],
    [20 + passo * 3, 51],
  ]);
  formar(contexto, '#9b8a6a', [
    [30 - passo * 2, 44],
    [34 - passo * 2, 44],
    [36 - passo * 3, 51],
    [30 - passo * 3, 51],
  ]);

  // Hábito curvado para a frente
  formar(contexto, habito, [
    [14, 28],
    [28, 20],
    [39, 25],
    [39, 36],
    [36, 47],
    [31, 44],
    [27, 49 - passo],
    [22, 45],
    [16, 48 + passo],
  ]);
  formar(contexto, habitoClaro, [
    [28, 26],
    [36, 27],
    [36, 38],
    [32, 43],
    [28, 40],
  ]);
  pintar(contexto, '#c8b583', 20, 38, 17, 2); // corda na cintura
  pintar(contexto, '#c8b583', 32, 38, 2, 8);

  // Sino preso nas costas
  pintar(contexto, '#3c2a1c', 7, 5, 20, 3);
  pintar(contexto, '#3c2a1c', 24, 5, 3, 22);
  formar(contexto, bronze, [
    [12, 8],
    [20, 8],
    [23, 14],
    [25, 26],
    [28, 31],
    [3, 31],
    [6, 26],
    [8, 14],
  ]);
  formar(contexto, bronzeClaro, [
    [12, 9],
    [15, 9],
    [13, 25],
    [8, 28],
    [10, 15],
  ]);
  pintar(contexto, '#6d4b1d', 5, 26, 21, 2);
  pintar(contexto, '#6d4b1d', 9, 15, 14, 1);
  circulo(contexto, '#2a1d12', 15.5 + passo, 33, 3);

  // Cabeça baixa, com capuz e barba
  formar(contexto, habito, [
    [28, 24],
    [31, 16],
    [38, 15],
    [43, 20],
    [43, 27],
    [36, 31],
    [30, 29],
  ]);
  formar(contexto, '#15100d', [
    [35, 20],
    [42, 20],
    [43, 26],
    [38, 29],
    [34, 26],
  ]);
  pintar(contexto, '#ffcf6a', 37, 23, 2, 2);
  pintar(contexto, '#ffcf6a', 41, 23, 1, 2);
  formar(contexto, '#b7ae97', [
    [37, 27],
    [43, 26],
    [42, 35],
    [39, 38],
  ]);

  // Mão que segura a corda do sino
  formar(contexto, '#a89b78', [
    [30, 32],
    [38, 31],
    [40, 34],
    [31, 36],
  ]);
}

export const DESENHOS_DOS_AVANCADOS = {
  sineiro: desenharSineiro,
};
