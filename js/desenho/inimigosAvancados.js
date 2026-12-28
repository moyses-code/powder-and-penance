/**
 * DESENHO DOS INIMIGOS AVANÇADOS (rodada 6 em diante) e do Zumbi, erguido pelo
 * Coveiro.
 *
 * Mesmas regras de sprites.js: formas empilhadas do fundo para a frente, todos
 * olhando para a direita. O tamanho padrão é 48 x 54, com os pés em y = 51;
 * quem é maior está em TAMANHOS_DOS_AVANCADOS, com os pés a 3 pixels da base.
 */

import { circulo, formar, pintar } from './pincel.js';

export const TAMANHOS_DOS_AVANCADOS = {
  carrasco: { largura: 64, altura: 72 },
  guardiao: { largura: 52, altura: 60 },
  coveiro: { largura: 52, altura: 60 },
};

/** Vermelho, verde e azul. Quem não está aqui usa o contorno escuro padrão. */
export const CONTORNOS_DOS_AVANCADOS = {
  coveiro: [138, 133, 162], // o manto preto sumiria no cenário escuro
};

/** Onde fica o brilho dos olhos, a partir do canto do sprite. O Coveiro não tem. */
export const OLHOS_DOS_AVANCADOS = {
  guardiao: { x: 32, y: 15 },
  sineiro: { x: 38, y: 24 },
  zumbi: { x: 33, y: 12 },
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

/** Como a Morte: manto preto em farrapos e um capuz onde só há escuridão. */
function desenharCoveiro(contexto, passo) {
  const manto = '#25232d';
  const mantoClaro = '#3a3745';
  const mantoEscuro = '#15141a';
  const vazio = '#030304';

  // Camada de trás, comprida e rasgada, arrastando no chão
  formar(contexto, mantoEscuro, [
    [14, 25],
    [27, 15],
    [37, 25],
    [40, 42],
    [43, 56 + passo],
    [38, 51],
    [34, 57],
    [30, 51],
    [25, 57 - passo],
    [20, 51],
    [14, 57],
    [12, 50],
    [5, 54 - passo],
    [9, 38],
  ]);

  // Camada da frente, em tiras de tamanhos diferentes
  formar(contexto, manto, [
    [15, 25],
    [27, 17],
    [36, 25],
    [38, 40],
    [37, 50 + passo],
    [33, 44],
    [30, 53],
    [26, 45],
    [22, 52 - passo],
    [18, 44],
    [12, 49],
    [12, 36],
  ]);

  // Dobras do pano
  for (const [x, topo, altura] of [
    [17, 33, 10],
    [22, 30, 15],
    [28, 34, 11],
    [33, 38, 8],
  ]) {
    pintar(contexto, mantoClaro, x, topo, 1.5, altura + passo);
  }
  formar(contexto, mantoEscuro, [
    [24, 35],
    [27, 33],
    [26, 43],
  ]);

  // Capa curta e rasgada sobre os ombros
  formar(contexto, mantoClaro, [
    [12, 28],
    [18, 19],
    [34, 19],
    [39, 27],
    [35, 32],
    [31, 28],
    [26, 34],
    [21, 28],
    [15, 34],
  ]);
  formar(contexto, manto, [
    [14, 28],
    [20, 21],
    [33, 22],
    [35, 27],
    [30, 25],
    [25, 30],
    [21, 25],
    [16, 30],
  ]);

  // Capuz grande, com a ponta caída para trás
  formar(contexto, manto, [
    [12, 11],
    [20, 4],
    [30, 1],
    [38, 6],
    [42, 14],
    [40, 23],
    [34, 28],
    [23, 27],
    [17, 20],
    [16, 13],
  ]);
  formar(contexto, mantoClaro, [
    [19, 7],
    [29, 2],
    [36, 5],
    [30, 6],
    [24, 11],
    [22, 20],
    [18, 15],
  ]);

  // Abertura do capuz: nem rosto, nem olhos
  formar(contexto, vazio, [
    [29, 8],
    [36, 8],
    [40, 14],
    [38, 22],
    [33, 25],
    [27, 21],
    [26, 13],
  ]);

  // Braço de osso, da manga até o cabo da pá (a mão é desenhada junto com a pá)
  formar(contexto, '#b9b094', [
    [32, 30],
    [45, 31],
    [45, 35],
    [32, 35],
  ]);
  pintar(contexto, '#7d755f', 34, 32, 10, 1); // vão entre os dois ossos

  // Manga larga e rasgada
  formar(contexto, mantoEscuro, [
    [27, 28],
    [37, 31],
    [38, 38],
    [36, 47],
    [33, 41],
    [30, 44],
    [26, 37],
  ]);
  formar(contexto, mantoClaro, [
    [25, 27],
    [32, 27],
    [38, 31],
    [37, 37],
    [32, 38],
    [26, 34],
  ]);
}

/** Morto recém-saído da terra: pele podre, roupa em farrapos, braços estendidos. */
function desenharZumbi(contexto, passo) {
  const pele = '#7d9263';
  const peleClara = '#a5b880';
  const peleEscura = '#4c5e42';
  const camisa = '#5b5560';
  const carne = '#8a3a3c';
  const terra = '#5f452f';

  // Pernas: uma calça rasgada, com o osso da canela à mostra
  formar(contexto, '#37342f', [
    [17, 36],
    [24, 36],
    [23 + passo * 3, 46],
    [15 + passo * 3, 46],
  ]);
  pintar(contexto, pele, 16 + passo * 3, 45, 5, 6);
  formar(contexto, '#45413a', [
    [24, 36],
    [31, 36],
    [32 - passo * 3, 43],
    [26 - passo * 3, 44],
  ]);
  pintar(contexto, '#d6cda8', 28 - passo * 3, 43, 2, 6);
  pintar(contexto, pele, 27 - passo * 3, 48, 7, 3);

  // Braço de trás
  formar(contexto, peleEscura, [
    [20, 22],
    [25, 20],
    [38, 24],
    [38, 27],
    [24, 27],
  ]);
  pintar(contexto, peleEscura, 38, 23, 4, 2);
  pintar(contexto, peleEscura, 38, 26, 3, 2);

  // Tronco torto, com a camisa aberta
  formar(contexto, pele, [
    [14, 22],
    [27, 19],
    [32, 25],
    [31, 38],
    [17, 38],
  ]);
  formar(contexto, camisa, [
    [13, 22],
    [22, 19],
    [22, 29],
    [24, 36],
    [21, 41 + passo],
    [18, 37],
    [14, 41 - passo],
    [13, 31],
  ]);
  formar(contexto, camisa, [
    [28, 34],
    [32, 32],
    [32, 40],
    [29, 37],
  ]);

  // Ferida na barriga e costelas
  formar(contexto, carne, [
    [23, 27],
    [30, 26],
    [30, 35],
    [25, 35],
  ]);
  for (const y of [27, 30, 33]) pintar(contexto, '#d6cda8', 24, y, 6, 1);

  // Cabeça caída para o lado, com o crânio exposto e a boca aberta
  formar(contexto, pele, [
    [21, 8],
    [27, 3],
    [35, 5],
    [38, 12],
    [35, 17],
    [35, 22],
    [27, 22],
    [22, 17],
  ]);
  formar(contexto, peleClara, [
    [29, 5],
    [35, 6],
    [36, 11],
    [31, 11],
  ]);
  formar(contexto, '#d6cda8', [
    [22, 8],
    [27, 3],
    [30, 5],
    [26, 10],
  ]);
  pintar(contexto, '#2f3a2a', 20, 8, 3, 8); // resto de cabelo
  pintar(contexto, '#141a12', 28, 10, 4, 4);
  pintar(contexto, '#141a12', 34, 10, 3, 4);
  pintar(contexto, '#dfffc0', 29, 11, 2, 2);
  pintar(contexto, '#dfffc0', 35, 11, 1, 2);
  pintar(contexto, '#2a1214', 29, 16, 6, 5);
  for (const x of [30, 33]) pintar(contexto, '#e6dfc0', x, 16, 1, 2);

  // Braço da frente, com dedos abertos
  formar(contexto, camisa, [
    [17, 23],
    [24, 22],
    [28, 27],
    [25, 31],
    [18, 30],
  ]);
  formar(contexto, peleClara, [
    [24, 25],
    [39, 29],
    [39, 32],
    [25, 31],
  ]);
  for (const y of [27, 30, 33]) pintar(contexto, peleClara, 39, y, 5, 1.5);
  pintar(contexto, carne, 30, 28, 4, 2);

  // Terra ainda grudada
  pintar(contexto, terra, 15, 25, 3, 2);
  pintar(contexto, terra, 18, 34, 4, 2);
  pintar(contexto, terra, 25, 6, 3, 2);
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
  coveiro: desenharCoveiro,
  zumbi: desenharZumbi,
  carrasco: desenharCarrasco,
  vulto: desenharVulto,
  incensario: desenharIncensario,
};

/**
 * Desenhadas apontando para a direita; "cabo" é o ponto em que giram. "apoio"
 * (opcional) leva esse ponto para longe do centro do corpo, em pixels da arena.
 * "poses" (opcional) são ângulos usados pela animação e pelo retrato do manual.
 */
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
  coveiro: {
    largura: 68,
    altura: 22,
    cabo: { x: 11, y: 11 }, // a mão segura perto da ponta do cabo
    apoio: { x: 10, y: -3.5 }, // onde a mão fica, à frente do corpo
    // Ângulos com o Coveiro olhando para a direita: 0 = para a frente
    poses: {
      noOmbro: -2.7, // atravessada no ombro, com a lâmina para trás e para cima
      noChao: 0.5,
    },
    desenhar(contexto) {
      // Cabo comprido, com pegador em "T"
      pintar(contexto, '#7a5a3a', 3, 9, 46, 4);
      pintar(contexto, '#5e432b', 1, 5, 4, 12);
      // Lâmina larga, gasta e suja de terra
      pintar(contexto, '#4d555c', 46, 8, 6, 6);
      formar(contexto, '#7f8a90', [
        [50, 3],
        [60, 2],
        [66, 11],
        [60, 20],
        [50, 19],
      ]);
      formar(contexto, '#b9c3c6', [
        [52, 5],
        [59, 4],
        [62, 10],
        [53, 10],
      ]);
      formar(contexto, '#5f452f', [
        [59, 8],
        [66, 11],
        [60, 20],
        [55, 17],
      ]);
      // Mão de osso fechada no cabo: fica aqui para girar junto com a pá
      formar(contexto, '#a39a80', [
        [7, 7],
        [16, 7],
        [16, 15],
        [7, 15],
      ]);
      for (const x of [7, 10, 13]) pintar(contexto, '#ded5b8', x, 7, 2, 8);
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
