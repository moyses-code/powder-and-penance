/**
 * PERSONAGENS: o desenho provisório de cada classe e de suas armas.
 *
 * Mesmas regras de sprites.js: formas empilhadas do fundo para a frente, todos
 * olhando para a direita, 48x54 pixels de arte, pés em y = 51.
 *
 * Todas as classes têm uma peça vermelha: é a cor que identifica o jogador no
 * meio dos inimigos.
 */

import { circulo, formar, pintar } from './pincel.js';

const VERMELHO = '#b8323a';
const VERMELHO_ESCURO = '#7d2029';
const OURO = '#c39a50';
const PELE = '#c08a63';
const FAIXA = '#e2d8bd';
const FAIXA_ESCURA = '#b3a585';

/** Forasteiro: chapéu de aba larga, lenço no rosto e poncho vermelho. */
function desenharClassic(contexto, passo) {
  // Pernas e botas com espora
  formar(contexto, '#4a3a33', [
    [18, 38],
    [24, 38],
    [22 + passo * 3, 47],
    [17 + passo * 3, 47],
  ]);
  formar(contexto, '#57453b', [
    [25, 38],
    [31, 38],
    [32 - passo * 3, 47],
    [26 - passo * 3, 47],
  ]);
  formar(contexto, '#6d4226', [
    [16 + passo * 3, 44],
    [22 + passo * 3, 44],
    [24 + passo * 3, 51],
    [16 + passo * 3, 51],
  ]);
  formar(contexto, '#7d4d2c', [
    [26 - passo * 3, 44],
    [32 - passo * 3, 44],
    [35 - passo * 3, 51],
    [26 - passo * 3, 51],
  ]);
  pintar(contexto, OURO, 14 + passo * 3, 48, 2, 2);

  // Casaco surrado, aberto na frente
  formar(contexto, '#5b4334', [
    [15, 21],
    [31, 21],
    [35, 45 - passo],
    [30, 43],
    [27, 34],
    [22, 34],
    [19, 46 + passo],
    [11, 43],
  ]);
  formar(contexto, '#8c8069', [
    [21, 22],
    [30, 22],
    [30, 36],
    [22, 36],
  ]);
  pintar(contexto, '#33231b', 18, 35, 15, 3);
  pintar(contexto, OURO, 25, 35, 4, 3);

  // Poncho
  formar(contexto, VERMELHO_ESCURO, [
    [13, 20],
    [32, 19],
    [37, 31],
    [31, 34],
    [24, 37],
    [16, 35],
    [9, 32],
  ]);
  formar(contexto, VERMELHO, [
    [15, 20],
    [31, 19],
    [34, 28],
    [25, 33],
    [13, 29],
  ]);
  for (let i = 0; i < 6; i++) pintar(contexto, OURO, 12 + i * 4, 28 + (i % 2) * 2, 3, 2);

  // Rosto na sombra, com lenço
  formar(contexto, '#1c1518', [
    [17, 10],
    [33, 10],
    [33, 17],
    [28, 22],
    [19, 19],
  ]);
  formar(contexto, VERMELHO, [
    [18, 18],
    [34, 17],
    [32, 23],
    [27, 26],
    [20, 22],
  ]);
  pintar(contexto, '#f3ead0', 26, 14, 2, 2);
  pintar(contexto, '#f3ead0', 31, 14, 2, 2);

  // Chapéu
  formar(contexto, '#6d4b33', [
    [17, 9],
    [18, 2],
    [23, 3],
    [26, 1],
    [32, 2],
    [34, 9],
  ]);
  pintar(contexto, '#2f2019', 17, 7, 17, 2);
  formar(contexto, '#7f593c', [
    [5, 7],
    [12, 9],
    [36, 9],
    [45, 6],
    [41, 11],
    [31, 13],
    [16, 13],
    [8, 11],
  ]);
}

/** Armadura negra pesada, manto de pele e elmo fechado com crina vermelha. */
function desenharBerserk(contexto, passo) {
  const ferro = '#4c4f5c';
  const ferroClaro = '#7b8090';
  const ferroEscuro = '#2f313c';

  // Capa rasgada
  formar(contexto, VERMELHO_ESCURO, [
    [12, 20],
    [26, 18],
    [24, 42],
    [19, 49 - passo],
    [15, 43],
    [10, 50 + passo],
    [7, 43],
    [2, 45],
    [6, 30],
  ]);

  // Pernas grossas
  formar(contexto, ferroEscuro, [
    [16, 37],
    [24, 37],
    [24 + passo * 3, 51],
    [15 + passo * 3, 51],
  ]);
  formar(contexto, ferro, [
    [25, 37],
    [33, 37],
    [36 - passo * 3, 51],
    [26 - passo * 3, 51],
  ]);
  formar(contexto, ferroClaro, [
    [26 - passo, 40],
    [33 - passo, 40],
    [30 - passo, 46],
  ]);

  // Peitoral, cinturão e saia de placas
  formar(contexto, ferro, [
    [13, 20],
    [35, 20],
    [36, 31],
    [33, 38],
    [16, 38],
  ]);
  formar(contexto, ferroClaro, [
    [25, 22],
    [34, 22],
    [33, 31],
    [27, 33],
  ]);
  pintar(contexto, '#3a281e', 15, 33, 20, 4);
  circulo(contexto, OURO, 27, 35, 2.5);
  for (const x of [15, 21, 27])
    formar(contexto, ferroEscuro, [
      [x, 37],
      [x + 6, 37],
      [x + 5, 43],
      [x + 1, 43],
    ]);

  // Manto de pele nos ombros
  const pelos = '#8b7a66';
  formar(contexto, pelos, [
    [8, 24],
    [10, 17],
    [18, 14],
    [32, 14],
    [39, 18],
    [41, 25],
    [36, 23],
    [34, 28],
    [29, 23],
    [24, 28],
    [19, 23],
    [15, 29],
    [12, 24],
  ]);
  for (const x of [12, 18, 24, 30, 36]) pintar(contexto, '#a9977f', x, 18, 1, 5);

  // Elmo com fresta e crina
  formar(contexto, VERMELHO, [
    [23, 4],
    [18, 0],
    [10, 3],
    [6, 12],
    [8, 20],
    [12, 12],
    [18, 8],
  ]);
  formar(contexto, ferro, [
    [17, 8],
    [22, 2],
    [30, 2],
    [35, 8],
    [35, 18],
    [28, 23],
    [18, 20],
  ]);
  formar(contexto, ferroClaro, [
    [25, 3],
    [29, 3],
    [31, 21],
    [27, 22],
  ]);
  pintar(contexto, '#100d12', 24, 11, 11, 3);
  pintar(contexto, '#f3ead0', 27, 12, 2, 1);
  pintar(contexto, '#f3ead0', 31, 12, 2, 1);
  for (const y of [16, 18]) pintar(contexto, ferroEscuro, 29, y, 5, 1);
}

/** Lutador de peito nu, com mãos e pernas enfaixadas e faixa na testa. */
function desenharMartialArtist(contexto, passo) {
  // Pontas da faixa da testa e da cintura, ao vento
  formar(contexto, VERMELHO, [
    [19, 11],
    [10, 9 + passo],
    [4, 13 + passo],
    [11, 13],
    [18, 14],
  ]);
  formar(contexto, VERMELHO_ESCURO, [
    [18, 33],
    [11, 38 - passo],
    [8, 45 - passo],
    [14, 42],
    [20, 36],
  ]);

  // Calça curta e pernas enfaixadas
  desenharPernaEnfaixada(contexto, 16 + passo * 3, FAIXA_ESCURA);
  desenharPernaEnfaixada(contexto, 27 - passo * 3, FAIXA);
  formar(contexto, '#3b3440', [
    [17, 33],
    [32, 33],
    [34 - passo * 2, 42],
    [26, 42],
    [24, 38],
    [22, 42],
    [15 + passo * 2, 42],
  ]);

  // Tronco
  formar(contexto, PELE, [
    [16, 20],
    [32, 20],
    [31, 28],
    [30, 35],
    [19, 35],
    [18, 28],
  ]);
  formar(contexto, '#a87350', [
    [16, 20],
    [21, 20],
    [21, 35],
    [19, 35],
    [18, 28],
  ]);
  pintar(contexto, '#a87350', 25, 26, 6, 1);
  for (const y of [29, 32]) pintar(contexto, '#a87350', 25, y, 4, 1);
  pintar(contexto, VERMELHO, 18, 32, 14, 3);

  // Braço de trás em guarda
  formar(contexto, PELE, [
    [17, 20],
    [22, 22],
    [19, 29],
    [14, 27],
  ]);
  formar(contexto, FAIXA_ESCURA, [
    [14, 26],
    [19, 28],
    [24, 24],
    [21, 20],
  ]);

  // Cabeça, cabelo preso e faixa
  formar(contexto, '#2b2024', [
    [17, 13],
    [18, 5],
    [25, 2],
    [32, 5],
    [33, 12],
    [25, 14],
    [21, 19],
  ]);
  circulo(contexto, '#2b2024', 17, 5, 3.5);
  formar(contexto, PELE, [
    [22, 9],
    [32, 9],
    [33, 15],
    [30, 21],
    [24, 20],
    [21, 15],
  ]);
  pintar(contexto, VERMELHO, 19, 9, 14, 3);
  pintar(contexto, '#1a1517', 26, 13, 2, 3);
  pintar(contexto, '#1a1517', 30, 13, 2, 3);
}

function desenharPernaEnfaixada(contexto, x, cor) {
  pintar(contexto, cor, x, 39, 6, 11);
  formar(contexto, cor, [
    [x, 47],
    [x + 6, 47],
    [x + 9, 51],
    [x, 51],
  ]);
  for (const y of [41, 44, 47]) pintar(contexto, '#968a6d', x, y, 6, 1);
}

/** Chapéu pontudo de aba enorme, túnica azul e cachecol vermelho. */
function desenharMage(contexto, passo) {
  const tunica = '#36477f';
  const tunicaClara = '#5268a8';
  const tunicaEscura = '#232d57';

  // Túnica que arrasta no chão
  formar(contexto, tunicaEscura, [
    [16, 20],
    [31, 20],
    [38, 48 + passo],
    [31, 51],
    [24, 49],
    [16, 51],
    [8, 48 - passo],
  ]);
  formar(contexto, tunica, [
    [19, 20],
    [31, 20],
    [36, 48 + passo],
    [29, 50],
    [22, 48],
    [18, 36],
  ]);
  formar(contexto, tunicaClara, [
    [26, 22],
    [30, 22],
    [32, 47],
    [28, 48],
  ]);
  formar(contexto, OURO, [
    [9, 46 - passo],
    [16, 49],
    [24, 47],
    [31, 49],
    [37, 46 + passo],
    [38, 48 + passo],
    [31, 51],
    [24, 49],
    [16, 51],
    [8, 48 - passo],
  ]);
  pintar(contexto, '#3a281e', 17, 33, 16, 3);
  pintar(contexto, '#7a5233', 18, 35, 5, 6); // bolsa

  // Manga larga
  formar(contexto, tunicaClara, [
    [17, 22],
    [23, 21],
    [31, 31],
    [27, 37],
    [18, 31],
  ]);

  // Rosto na sombra e cachecol
  formar(contexto, '#17131a', [
    [18, 12],
    [32, 12],
    [33, 18],
    [27, 23],
    [19, 20],
  ]);
  pintar(contexto, '#9fe8ff', 25, 14, 2, 3);
  pintar(contexto, '#9fe8ff', 30, 14, 2, 3);
  formar(contexto, VERMELHO, [
    [16, 19],
    [24, 21],
    [33, 18],
    [32, 24],
    [23, 26],
    [16, 24],
  ]);
  formar(contexto, VERMELHO_ESCURO, [
    [17, 22],
    [11, 27],
    [9, 35 + passo],
    [14, 33],
    [20, 25],
  ]);

  // Chapéu com a ponta dobrada
  formar(contexto, tunica, [
    [15, 11],
    [17, 4],
    [13, 0],
    [6, 2],
    [11, -3],
    [21, -1],
    [29, 4],
    [34, 11],
  ]);
  formar(contexto, tunicaClara, [
    [20, 1],
    [26, 3],
    [30, 10],
    [24, 10],
  ]);
  pintar(contexto, OURO, 16, 8, 17, 2);
  formar(contexto, tunica, [
    [4, 12],
    [14, 9],
    [35, 9],
    [45, 12],
    [35, 14],
    [14, 14],
  ]);
}

/** Caçadora ou caçador de capuz verde, capa curta e aljava nas costas. */
function desenharArcher(contexto, passo) {
  const pano = '#4d6b3c';
  const panoClaro = '#6f9153';
  const couro = '#6b482f';

  // Aljava com penas vermelhas
  formar(contexto, '#553623', [
    [8, 17],
    [14, 13],
    [21, 33],
    [15, 35],
  ]);
  for (const [x, y] of [
    [5, 9],
    [9, 7],
    [13, 6],
  ]) {
    pintar(contexto, '#d9cfae', x + 1, y + 4, 1, 6);
    pintar(contexto, VERMELHO, x, y, 3, 5);
  }

  // Pernas
  formar(contexto, '#3e352f', [
    [18, 37],
    [24, 37],
    [22 + passo * 3, 51],
    [17 + passo * 3, 51],
  ]);
  formar(contexto, '#4b4038', [
    [25, 37],
    [31, 37],
    [32 - passo * 3, 51],
    [26 - passo * 3, 51],
  ]);
  pintar(contexto, couro, 16 + passo * 3, 44, 7, 7);
  pintar(contexto, couro, 26 - passo * 3, 44, 8, 7);

  // Capa curta e gibão de couro
  formar(contexto, '#35492b', [
    [14, 20],
    [24, 20],
    [22, 38],
    [17, 42 + passo],
    [14, 37],
    [9, 40 - passo],
    [10, 28],
  ]);
  formar(contexto, couro, [
    [18, 20],
    [31, 20],
    [31, 33],
    [33, 41],
    [17, 41],
  ]);
  formar(contexto, '#87603f', [
    [25, 21],
    [30, 21],
    [30, 33],
    [26, 33],
  ]);
  pintar(contexto, '#33231b', 18, 32, 14, 3);
  formar(contexto, '#33231b', [
    [18, 21],
    [21, 21],
    [31, 31],
    [31, 34],
  ]); // correia

  // Capuz, rosto e cachecol
  formar(contexto, pano, [
    [14, 20],
    [16, 8],
    [22, 2],
    [30, 3],
    [36, 9],
    [33, 13],
    [33, 20],
    [24, 24],
  ]);
  formar(contexto, panoClaro, [
    [18, 9],
    [23, 3],
    [30, 4],
    [34, 9],
    [25, 8],
    [20, 16],
  ]);
  formar(contexto, PELE, [
    [24, 10],
    [33, 11],
    [33, 17],
    [29, 20],
    [24, 18],
  ]);
  formar(contexto, '#3a2a25', [
    [23, 9],
    [34, 10],
    [33, 13],
    [24, 13],
  ]);
  pintar(contexto, '#1a1517', 27, 14, 2, 2);
  pintar(contexto, '#1a1517', 31, 14, 2, 2);
  formar(contexto, VERMELHO, [
    [17, 19],
    [25, 18],
    [33, 18],
    [31, 24],
    [23, 26],
    [16, 24],
  ]);
}

export const DESENHOS_DAS_CLASSES = {
  classic: desenharClassic,
  berserk: desenharBerserk,
  martialArtist: desenharMartialArtist,
  mage: desenharMage,
  archer: desenharArcher,
};

/* ==================== ARMAS ==================== */

/**
 * Desenhadas apontando para a direita. "cabo" é o ponto da mão, em torno do
 * qual a arma gira.
 */
export const DESENHOS_DAS_ARMAS = {
  classic: {
    largura: 30,
    altura: 18,
    cabo: { x: 5, y: 9 },
    desenhar(contexto) {
      formar(contexto, '#7a4a2c', [
        [3, 6],
        [10, 6],
        [9, 10],
        [6, 16],
        [1, 15],
      ]);
      pintar(contexto, '#aab1b8', 8, 4, 20, 4); // cano
      pintar(contexto, '#6b727b', 9, 4, 8, 7); // tambor
      for (const x of [11, 14]) pintar(contexto, '#3d434b', x, 5, 1, 5);
      pintar(contexto, '#c9cfd4', 26, 2, 2, 2); // mira
      pintar(contexto, OURO, 11, 12, 4, 1); // gatilho
    },
  },
  // Artilheiro: três canos de latão presos por anéis, com a manivela do lado
  metralhadora: {
    largura: 46,
    altura: 24,
    cabo: { x: 9, y: 11 },
    desenhar(contexto) {
      formar(contexto, '#7a4a2c', [
        [2, 8],
        [10, 7],
        [10, 13],
        [6, 20],
        [1, 18],
      ]);
      pintar(contexto, '#6b727b', 9, 5, 12, 11); // caixa
      pintar(contexto, OURO, 9, 5, 12, 2);
      for (const y of [5, 9, 13]) pintar(contexto, '#aab1b8', 21, y, 22, 3); // canos
      for (const y of [8, 12]) pintar(contexto, '#3d434b', 21, y, 21, 1);
      for (const x of [25, 37]) pintar(contexto, OURO, x, 4, 3, 13); // anéis
      pintar(contexto, '#3d434b', 14, 16, 2, 5); // manivela
      pintar(contexto, VERMELHO, 12, 20, 6, 3);
    },
  },
  // Caçador de Feras: espingarda de cano duplo com coronha de madeira
  doze: {
    largura: 46,
    altura: 18,
    cabo: { x: 13, y: 9 },
    desenhar(contexto) {
      formar(contexto, '#7a4a2c', [
        [1, 7],
        [15, 5],
        [16, 11],
        [9, 12],
        [2, 16],
      ]);
      pintar(contexto, '#5a3520', 20, 10, 11, 3); // apoio da outra mão
      pintar(contexto, '#aab1b8', 15, 4, 29, 3); // cano de cima
      pintar(contexto, '#7d858e', 15, 7, 29, 3); // cano de baixo
      pintar(contexto, '#3d434b', 14, 4, 5, 7);
      pintar(contexto, VERMELHO, 21, 4, 3, 6); // tira de pano
      pintar(contexto, OURO, 15, 12, 4, 1); // gatilho
    },
  },
  berserk: {
    largura: 66,
    altura: 42,
    cabo: { x: 12, y: 21 },
    desenhar(contexto) {
      pintar(contexto, '#5d3d2a', 2, 19, 58, 4);
      for (const x of [8, 13, 18]) pintar(contexto, VERMELHO, x, 19, 3, 4);
      formar(contexto, '#808a97', [
        [44, 18],
        [40, 4],
        [48, 1],
        [58, 2],
        [64, 7],
        [58, 18],
      ]);
      formar(contexto, '#808a97', [
        [44, 24],
        [40, 38],
        [48, 41],
        [58, 40],
        [64, 35],
        [58, 24],
      ]);
      formar(contexto, '#cbd3d9', [
        [40, 4],
        [48, 1],
        [58, 2],
        [64, 7],
        [56, 5],
        [48, 5],
      ]);
      formar(contexto, '#cbd3d9', [
        [40, 38],
        [48, 41],
        [58, 40],
        [64, 35],
        [56, 37],
        [48, 37],
      ]);
      pintar(contexto, '#3f4550', 44, 16, 14, 10);
      circulo(contexto, OURO, 51, 21, 3);
    },
  },
  mage: {
    largura: 58,
    altura: 20,
    cabo: { x: 20, y: 10 },
    desenhar(contexto) {
      formar(contexto, '#6d4a30', [
        [1, 9],
        [18, 8],
        [34, 9],
        [44, 7],
        [44, 12],
        [32, 12],
        [16, 12],
        [1, 12],
      ]);
      for (const x of [15, 20, 25]) pintar(contexto, VERMELHO, x, 8, 2, 5);
      formar(contexto, '#8a6240', [
        [42, 8],
        [47, 2],
        [55, 1],
        [49, 5],
        [47, 10],
      ]);
      formar(contexto, '#8a6240', [
        [42, 11],
        [47, 18],
        [55, 19],
        [49, 15],
        [47, 10],
      ]);
      formar(contexto, '#7fe0ff', [
        [46, 10],
        [51, 5],
        [57, 10],
        [51, 15],
      ]);
      formar(contexto, '#e2fbff', [
        [49, 9],
        [51, 7],
        [53, 9],
        [51, 11],
      ]);
    },
  },
  archer: {
    largura: 36,
    altura: 46,
    cabo: { x: 8, y: 23 },
    desenhar(contexto) {
      formar(contexto, '#8a5a34', [
        [8, 1],
        [15, 5],
        [20, 14],
        [21, 23],
        [20, 32],
        [15, 41],
        [8, 45],
        [12, 40],
        [16, 31],
        [17, 23],
        [16, 15],
        [12, 6],
      ]);
      pintar(contexto, VERMELHO, 17, 19, 4, 8);
      formar(contexto, '#e3dcc0', [
        [8, 2],
        [9, 2],
        [5, 23],
        [9, 44],
        [8, 44],
        [4, 23],
      ]); // corda
      pintar(contexto, '#d9cfae', 5, 22, 24, 2); // flecha
      formar(contexto, '#c9cfd4', [
        [28, 19],
        [35, 23],
        [28, 27],
      ]);
    },
  },
};

/** Membros do Martial Artist: alternam a cada golpe. */
export const DESENHOS_DOS_MEMBROS = {
  punho: {
    largura: 26,
    altura: 14,
    cabo: { x: 2, y: 7 },
    desenhar(contexto) {
      formar(contexto, PELE, [
        [1, 4],
        [9, 4],
        [9, 11],
        [1, 10],
      ]);
      formar(contexto, FAIXA, [
        [8, 4],
        [17, 3],
        [23, 2],
        [25, 6],
        [24, 11],
        [17, 12],
        [8, 11],
      ]);
      for (const x of [10, 13, 16]) pintar(contexto, '#968a6d', x, 4, 1, 7);
    },
  },
  perna: {
    largura: 38,
    altura: 18,
    cabo: { x: 2, y: 9 },
    desenhar(contexto) {
      formar(contexto, '#3b3440', [
        [1, 4],
        [11, 5],
        [11, 13],
        [1, 14],
      ]);
      formar(contexto, FAIXA, [
        [10, 5],
        [29, 6],
        [29, 2],
        [34, 1],
        [36, 13],
        [28, 13],
        [10, 13],
      ]);
      for (const x of [13, 17, 21, 25]) pintar(contexto, '#968a6d', x, 6, 1, 7);
    },
  },
};
