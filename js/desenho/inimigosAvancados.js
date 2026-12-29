/**
 * DESENHO DOS INIMIGOS AVANÇADOS (rodada 6 em diante). O Coveiro e o Zumbi que
 * ele ergue têm animações completas e ficam na pasta avancados/.
 *
 * Mesmas regras de sprites.js: formas empilhadas do fundo para a frente, todos
 * olhando para a direita. O tamanho padrão é 48 x 54, com os pés em y = 51;
 * quem é maior está em TAMANHOS_DOS_AVANCADOS, com os pés a 3 pixels da base.
 */

import { circulo, formar, pintar } from './pincel.js';

export const TAMANHOS_DOS_AVANCADOS = {
  carrasco: { largura: 64, altura: 72 },
  guardiao: { largura: 52, altura: 60 },
};

/** Onde fica o brilho dos olhos, a partir do canto do sprite. */
export const OLHOS_DOS_AVANCADOS = {
  guardiao: { x: 32, y: 15 },
  sineiro: { x: 38, y: 24 },
  carrasco: { x: 40, y: 18 },
  vulto: { x: 30, y: 14 },
  incensario: { x: 29, y: 17 },
};

/** Armadura vazia e rachada: pela fenda do peito só se vê uma luz fria. */
function desenharGuardiao(contexto, passo) {
  const ferro = '#5d6670';
  const ferroClaro = '#8f9ba3';
  const ferroEscuro = '#373e48';
  const ferrugem = '#7a4a34';

  // Capa curta e rasgada
  formar(contexto, '#2d3340', [
    [14, 22],
    [26, 20],
    [22, 44],
    [18, 52 - passo],
    [14, 44],
    [8, 50 + passo],
    [9, 32],
  ]);

  // Pernas pesadas
  formar(contexto, ferroEscuro, [
    [17, 40],
    [25, 40],
    [25 + passo * 2, 57],
    [15 + passo * 2, 57],
  ]);
  formar(contexto, ferro, [
    [27, 40],
    [35, 40],
    [38 - passo * 2, 57],
    [28 - passo * 2, 57],
  ]);
  pintar(contexto, ferroClaro, 28 - passo, 46, 8, 3);
  pintar(contexto, ferrugem, 18 + passo, 50, 5, 2);

  // Peitoral largo
  formar(contexto, ferro, [
    [13, 21],
    [38, 21],
    [39, 34],
    [35, 43],
    [16, 43],
    [12, 33],
  ]);
  formar(contexto, ferroClaro, [
    [27, 22],
    [37, 22],
    [37, 32],
    [30, 36],
  ]);
  for (const y of [38, 41]) pintar(contexto, ferroEscuro, 16, y, 19, 1);

  // Fenda com luz por dentro: a armadura está oca
  formar(contexto, '#10141c', [
    [22, 23],
    [27, 25],
    [24, 30],
    [28, 35],
    [22, 40],
    [20, 33],
    [23, 29],
  ]);
  formar(contexto, '#7fd0e8', [
    [23, 26],
    [25, 27],
    [23, 30],
    [25, 34],
    [23, 37],
    [22, 33],
    [23, 30],
  ]);

  // Ombreiras
  circulo(contexto, ferroEscuro, 14, 24, 6);
  circulo(contexto, ferroClaro, 38, 24, 6);
  pintar(contexto, ferrugem, 36, 26, 5, 2);

  // Elmo fechado, com crista quebrada
  formar(contexto, ferroEscuro, [
    [20, 6],
    [24, 1],
    [27, 4],
    [31, 2],
    [31, 8],
  ]);
  formar(contexto, ferro, [
    [18, 9],
    [24, 5],
    [33, 5],
    [37, 11],
    [36, 21],
    [29, 25],
    [19, 22],
  ]);
  formar(contexto, ferroClaro, [
    [28, 6],
    [33, 6],
    [35, 11],
    [31, 12],
  ]);
  pintar(contexto, '#0d0f15', 25, 13, 12, 3);
  pintar(contexto, '#8fe0f5', 28, 14, 2, 1);
  pintar(contexto, '#8fe0f5', 33, 14, 2, 1);
  for (const x of [28, 31, 34]) pintar(contexto, ferroEscuro, x, 18, 1, 4);
}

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

/** Gigante de capuz vermelho, peito nu e avental de couro. */
function desenharCarrasco(contexto, passo) {
  const pele = '#9a7a66';
  const peleClara = '#bb9a80';
  const couro = '#4a3024';

  // Pernas grossas
  formar(contexto, '#2c2628', [
    [20, 48],
    [30, 48],
    [30 + passo * 2, 69],
    [18 + passo * 2, 69],
  ]);
  formar(contexto, '#38302f', [
    [34, 48],
    [44, 48],
    [47 - passo * 2, 69],
    [35 - passo * 2, 69],
  ]);
  pintar(contexto, '#7d7a80', 18 + passo * 2, 62, 12, 2);
  pintar(contexto, '#7d7a80', 36 - passo * 2, 62, 11, 2);

  // Tronco largo
  formar(contexto, pele, [
    [12, 27],
    [24, 22],
    [44, 22],
    [54, 29],
    [51, 42],
    [46, 52],
    [18, 52],
    [13, 41],
  ]);
  formar(contexto, peleClara, [
    [36, 25],
    [48, 27],
    [47, 35],
    [38, 37],
  ]);
  for (const [x, y] of [
    [20, 33],
    [23, 37],
    [44, 39],
  ])
    pintar(contexto, '#6d3f3a', x, y, 6, 1); // cicatrizes

  // Avental e cinto de correntes
  formar(contexto, couro, [
    [21, 39],
    [45, 39],
    [48, 61 + passo],
    [40, 58],
    [34, 63],
    [27, 58],
    [19, 61 - passo],
  ]);
  formar(contexto, '#66452f', [
    [35, 41],
    [44, 41],
    [45, 56],
    [37, 56],
  ]);
  pintar(contexto, '#6e2028', 25, 47, 7, 5);
  pintar(contexto, '#6e2028', 28, 52, 3, 5);
  for (let i = 0; i < 9; i++) pintar(contexto, '#9a979c', 19 + i * 3, 39 + (i % 2), 2, 2);

  // Braços
  formar(contexto, pele, [
    [10, 28],
    [18, 27],
    [17, 44],
    [11, 47],
    [7, 40],
  ]);
  formar(contexto, peleClara, [
    [46, 27],
    [55, 30],
    [55, 40],
    [48, 43],
    [44, 36],
  ]);
  pintar(contexto, couro, 8, 40, 9, 4);
  pintar(contexto, couro, 47, 37, 9, 4);

  // Capuz pontudo, com dois furos
  formar(contexto, '#5a1a22', [
    [22, 28],
    [24, 12],
    [30, 3],
    [40, 5],
    [46, 14],
    [46, 28],
    [36, 34],
  ]);
  formar(contexto, '#84303a', [
    [31, 5],
    [39, 6],
    [43, 13],
    [35, 12],
    [31, 24],
  ]);
  pintar(contexto, '#120c0f', 34, 16, 5, 4);
  pintar(contexto, '#120c0f', 41, 16, 4, 4);
  pintar(contexto, '#ffb45e', 36, 17, 2, 2);
  pintar(contexto, '#ffb45e', 42, 17, 2, 2);
  for (const x of [35, 38, 41]) pintar(contexto, '#3a1016', x, 24, 1, 4);
}

/** Espectro sem pernas: véu rasgado, braços longos e rosto vazio. */
function desenharVulto(contexto, passo) {
  const veu = '#6d7fa8';
  const veuClaro = '#a9bbdc';
  const veuEscuro = '#3f4a70';

  formar(contexto, veuEscuro, [
    [17, 20],
    [30, 16],
    [36, 28],
    [33, 40],
    [27, 45],
    [21, 51 - passo],
    [19, 44],
    [12, 50 + passo * 2],
    [13, 40],
    [5, 45 + passo],
    [11, 31],
  ]);
  formar(contexto, veu, [
    [20, 19],
    [31, 17],
    [35, 28],
    [30, 37],
    [25, 45 + passo],
    [23, 37],
    [17, 43 - passo],
    [16, 30],
  ]);
  formar(contexto, veuClaro, [
    [26, 20],
    [31, 19],
    [33, 27],
    [28, 34],
  ]);

  // Capuz e rosto escuro
  formar(contexto, veu, [
    [18, 21],
    [19, 9],
    [26, 2],
    [34, 6],
    [36, 16],
    [31, 24],
  ]);
  formar(contexto, veuClaro, [
    [20, 10],
    [26, 3],
    [32, 5],
    [25, 9],
    [22, 17],
  ]);
  formar(contexto, '#0c0f1c', [
    [25, 9],
    [33, 8],
    [35, 15],
    [32, 22],
    [26, 20],
  ]);
  pintar(contexto, '#dff4ff', 27, 13, 2, 3);
  pintar(contexto, '#dff4ff', 32, 13, 2, 3);

  // Braços com garras
  formar(contexto, veuEscuro, [
    [19, 25],
    [24, 24],
    [34, 33],
    [32, 36],
  ]);
  formar(contexto, veuClaro, [
    [30, 23],
    [34, 24],
    [43, 28],
    [42, 31],
  ]);
  for (const y of [26, 29, 32]) pintar(contexto, '#dfe8f7', 42, y, 5, 1);
  for (const y of [33, 36]) pintar(contexto, '#c3cfe8', 33, y, 5, 1);
}

/** Sacerdote de mitra alta e manto claro, chamuscado na barra. */
function desenharIncensario(contexto, passo) {
  const manto = '#a08f74';
  const mantoClaro = '#cdbd9b';
  const estola = '#8a2832';

  pintar(contexto, '#2a2226', 19 + passo * 3, 45, 6, 6);
  pintar(contexto, '#2a2226', 28 - passo * 3, 45, 6, 6);

  // Manto comprido
  formar(contexto, manto, [
    [17, 23],
    [32, 23],
    [36, 36],
    [38, 48 + passo],
    [12, 48 - passo],
    [14, 35],
  ]);
  formar(contexto, mantoClaro, [
    [25, 24],
    [32, 24],
    [35, 42],
    [27, 42],
  ]);
  formar(contexto, '#2b1d19', [
    [12, 48 - passo],
    [16, 43],
    [20, 47],
    [25, 42],
    [30, 47],
    [34, 43],
    [38, 48 + passo],
  ]);
  for (const x of [17, 27, 33]) pintar(contexto, '#ff8a3c', x, 46, 2, 1); // brasas na barra

  // Estola com bordado
  formar(contexto, estola, [
    [22, 23],
    [28, 23],
    [29, 43],
    [23, 43],
  ]);
  pintar(contexto, '#d9b25a', 25, 26, 2, 7);
  pintar(contexto, '#d9b25a', 23, 28, 6, 2);
  pintar(contexto, '#d9b25a', 23, 40, 6, 1);

  // Rosto coberto por pano, só com os olhos
  formar(contexto, '#5a4a3c', [
    [20, 12],
    [33, 12],
    [34, 20],
    [29, 26],
    [21, 23],
  ]);
  pintar(contexto, '#15100d', 24, 15, 10, 4);
  pintar(contexto, '#ff9a4a', 26, 16, 2, 2);
  pintar(contexto, '#ff9a4a', 31, 16, 2, 2);

  // Mitra
  formar(contexto, mantoClaro, [
    [19, 13],
    [20, 5],
    [27, 0],
    [33, 5],
    [34, 13],
  ]);
  pintar(contexto, estola, 19, 11, 15, 2);
  pintar(contexto, '#d9b25a', 26, 3, 2, 8);
  pintar(contexto, '#d9b25a', 24, 5, 6, 2);

  // Braço estendido
  formar(contexto, manto, [
    [28, 26],
    [33, 25],
    [38, 30],
    [36, 34],
    [28, 32],
  ]);
}

export const DESENHOS_DOS_AVANCADOS = {
  guardiao: desenharGuardiao,
  sineiro: desenharSineiro,
  carrasco: desenharCarrasco,
  vulto: desenharVulto,
  incensario: desenharIncensario,
};

/** Desenhadas apontando para a direita; "cabo" é o ponto em que giram. */
export const ARMAS_DOS_AVANCADOS = {
  // Escudo visto quase de lado, à frente do corpo
  guardiao: {
    largura: 38,
    altura: 46,
    cabo: { x: 6, y: 23 },
    desenhar(contexto) {
      pintar(contexto, '#3a3f49', 4, 21, 18, 4);
      formar(contexto, '#454e5a', [
        [20, 3],
        [30, 1],
        [35, 10],
        [36, 23],
        [35, 36],
        [30, 45],
        [20, 43],
        [23, 23],
      ]);
      formar(contexto, '#7d8a94', [
        [25, 5],
        [29, 4],
        [32, 12],
        [33, 23],
        [32, 34],
        [29, 42],
        [25, 41],
        [27, 23],
      ]);
      pintar(contexto, '#7a4a34', 27, 12, 3, 5);
      pintar(contexto, '#c39a50', 28, 19, 5, 8);
    },
  },
  carrasco: {
    largura: 66,
    altura: 34,
    cabo: { x: 6, y: 15 },
    desenhar(contexto) {
      pintar(contexto, '#4a3024', 2, 13, 26, 5);
      pintar(contexto, '#c39a50', 26, 11, 3, 9);
      formar(contexto, '#7f8a92', [
        [28, 6],
        [60, 3],
        [64, 9],
        [63, 30],
        [30, 26],
      ]);
      formar(contexto, '#c3ccd0', [
        [30, 22],
        [63, 25],
        [63, 31],
        [30, 27],
      ]);
      circulo(contexto, '#23262c', 57, 10, 2.5);
      pintar(contexto, '#7c2a30', 44, 24, 9, 4);
    },
  },
  incensario: {
    largura: 38,
    altura: 40,
    cabo: { x: 5, y: 3 },
    desenhar(contexto) {
      // Corrente e turíbulo pendurado
      for (let i = 0; i < 7; i++) pintar(contexto, '#c9b27a', 5 + i * 3, 3 + i * 3, 2, 2);
      formar(contexto, '#a87a34', [
        [23, 22],
        [33, 22],
        [36, 28],
        [32, 35],
        [24, 35],
        [20, 28],
      ]);
      pintar(contexto, '#ff8a3c', 23, 27, 11, 4);
      pintar(contexto, '#ffe3a1', 26, 28, 5, 2);
      formar(contexto, '#dcb060', [
        [24, 22],
        [28, 17],
        [32, 22],
      ]);
    },
  },
};
