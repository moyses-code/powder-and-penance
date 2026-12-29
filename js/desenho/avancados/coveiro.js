/**
 * COVEIRO: como a Morte, com um manto preto em farrapos e um capuz onde só há
 * escuridão. Uma mão de osso segura a pá.
 *
 * O corpo tem 52 x 60, olha para a direita e pisa em y = 57. A pá é uma arma:
 * no jogo ela é desenhada por cima do corpo e gira sozinha (renderizador.js).
 * Só na morte ela entra no desenho, porque cai junto com ele.
 */

import { cairComQuique, criarCiclo, criarSequencia, misturar } from '../escultor.js';

const CHAO = 57;
const VAZIO = '#030304';

export const CORPO_DO_COVEIRO = {
  largura: 52,
  altura: 60,
  margem: 30, // espaço dos lados, para a pá caída no chão
  corDoContorno: [138, 133, 162], // o manto preto sumiria no cenário escuro
};

/** O que uma pose tem quando ninguém diz o contrário. */
const POSE_PADRAO = {
  vento: 0, // para que lado as pontas do manto balançam, de -1 a 1
  passo: 0, // pontas da frente e de trás sobem em tempos diferentes, de -1 a 1
  inclinacao: 0, // positivo = curvado para a frente
  descer: 0,
};

export function desenharCoveiro(escultor, poseParcial) {
  if (poseParcial.queda !== undefined) {
    desenharMorte(escultor, poseParcial.queda);
    return;
  }
  const pose = { ...POSE_PADRAO, ...poseParcial };
  escultor.inclinar({ base: 46, quantidade: pose.inclinacao, descer: pose.descer }, () => {
    desenharManto(escultor, pose);
    desenharCapaDosOmbros(escultor);
    desenharCapuz(escultor);
  });
  // O braço não acompanha o corpo: a mão tem de continuar no cabo da pá.
  desenharBraco(escultor);
}

/* ==================== PARTES DO CORPO ==================== */

function desenharManto(escultor, { vento, passo }) {
  /** Ponta do manto: quanto mais solta, mais o vento a leva. */
  const ponta = (x, y, folga = 1) => [x + vento * folga * 1.6, y];

  // Camada de trás, comprida e rasgada, arrastando no chão
  escultor.peca('mantoNegroFundo', [
    [14, 25],
    [27, 15],
    [37, 25],
    [40, 42],
    ponta(43, 56 + passo),
    [38, 51],
    ponta(34, 57),
    [30, 51],
    ponta(25, 57 - passo),
    [20, 51],
    ponta(14, 57),
    [12, 50],
    ponta(5, 54 - passo, 1.5),
    [9, 38],
  ]);

  // Camada da frente, em tiras de tamanhos diferentes
  escultor.peca('mantoNegro', [
    [15, 25],
    [27, 17],
    [36, 25],
    [38, 40],
    ponta(37, 50 + passo),
    [33, 44],
    ponta(30, 53),
    [26, 45],
    ponta(22, 52 - passo),
    [18, 44],
    ponta(12, 49, 1.4),
    [12, 36],
  ]);

  // Dobras do pano: um lado claro e, colado nele, a sombra
  for (const [x, topo, altura] of [
    [17, 33, 10],
    [22, 31, 14],
    [28, 34, 11],
    [33, 38, 8],
  ]) {
    const base = topo + altura + passo;
    escultor.linha('#46424f', [x, topo], ponta(x, base, 0.6));
    escultor.linha('#121117', [x + 1, topo + 1], ponta(x + 1, base, 0.6));
  }
  escultor.vazio('#0e0d12', [
    [24, 35],
    [27, 33],
    [26 + vento, 43],
  ]);

  // Remendo costurado e fios soltos
  escultor.peca(
    'mantoNegroClaro',
    [
      [18, 37],
      [22, 36],
      [23, 41],
      [19, 42],
    ],
    -0.6,
  );
  for (const [x, y] of [
    [18, 38],
    [22, 40],
  ])
    escultor.detalhe('#7d7789', x, y);

  // Terra dos túmulos na barra
  for (const [x, y, largura] of [
    [13, 54, 2],
    [15, 52, 1],
    [24, 54, 2],
    [26, 52, 1],
    [33, 54, 2],
    [40, 53 + passo, 2],
    [8, 52 - passo, 2],
    [29, 50, 1],
  ]) {
    const [pontaX, pontaY] = ponta(x, y);
    escultor.detalhe('#4a3829', pontaX, pontaY, largura, 1);
  }
}

function desenharCapaDosOmbros(escultor) {
  escultor.peca('mantoNegroClaro', [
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
  escultor.peca('mantoNegro', [
    [14, 28],
    [20, 21],
    [33, 22],
    [35, 27],
    [30, 25],
    [25, 30],
    [21, 25],
    [16, 30],
  ]);
}

function desenharCapuz(escultor) {
  // Capuz grande, com a ponta caída para trás
  escultor.peca('mantoNegro', [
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
  escultor.peca('mantoNegroClaro', [
    [19, 7],
    [29, 2],
    [36, 5],
    [30, 6],
    [24, 11],
    [22, 20],
    [18, 15],
  ]);
  // Vincos do pano, que nascem na ponta e abraçam a cabeça
  escultor.linha('#15141a', [16, 11], [23, 8]);
  escultor.linha('#15141a', [18, 17], [21, 23]);
  escultor.linha('#524d60', [19, 18], [23, 24]);

  // Abertura do capuz: nem rosto, nem olhos
  const abertura = [
    [29, 8],
    [36, 8],
    [40, 14],
    [38, 22],
    [33, 25],
    [27, 21],
    [26, 13],
  ];
  escultor.vazio(VAZIO, abertura);
  // Bainha gasta em volta da abertura, com um ponto de costura aqui e ali
  escultor.linha('#5c576b', abertura[5], abertura[6]);
  escultor.linha('#5c576b', abertura[6], abertura[0]);
  escultor.linha('#4a4656', abertura[0], abertura[1]);
  escultor.linha('#24222b', abertura[4], abertura[5]);
  for (const [x, y] of [
    [25, 16],
    [27, 10],
    [32, 7],
  ])
    escultor.detalhe('#8b859a', x, y);
}

/** Da manga até o cabo da pá. A mão é desenhada junto com a pá. */
function desenharBraco(escultor) {
  escultor.haste('osso', [32, 31], [45, 31.5], 2.2, 0.3);
  escultor.haste('osso', [32, 34.5], [45, 34.5], 2, -0.3);
  escultor.linha('#4b4336', [36, 32], [44, 33]); // vão entre os dois ossos

  // Manga larga e rasgada
  escultor.peca('mantoNegroFundo', [
    [27, 28],
    [37, 31],
    [38, 38],
    [36, 47],
    [33, 41],
    [30, 44],
    [26, 37],
  ]);
  escultor.peca('mantoNegroClaro', [
    [25, 27],
    [32, 27],
    [38, 31],
    [37, 37],
    [32, 38],
    [26, 34],
  ]);
  escultor.linha('#24222b', [28, 30], [35, 36]);
}

/* ==================== PÁ ==================== */

/** Desenhada apontando para a direita, com a ponta do cabo em x = 1. */
export function desenharPa(escultor, { comMao = true } = {}) {
  // Cabo comprido, com pegador em "T"
  escultor.peca('madeira', [
    [3, 9],
    [49, 9],
    [49, 13],
    [3, 13],
  ]);
  escultor.peca(
    'madeira',
    [
      [1, 5],
      [5, 5],
      [5, 17],
      [1, 17],
    ],
    -0.4,
  );
  // Tira de couro enrolada no meio do cabo
  for (const x of [27, 30, 33]) escultor.haste('couro', [x, 8.6], [x + 1.5, 13.4], 1.8);

  // Lâmina larga, gasta e suja de terra
  escultor.peca('aco', [
    [46, 8],
    [52, 8],
    [52, 14],
    [46, 14],
  ]);
  escultor.peca('aco', [
    [50, 3],
    [60, 2],
    [66, 11],
    [60, 20],
    [50, 19],
  ]);
  escultor.linha('#4a4b52', [52, 11], [60, 11]); // nervura do meio
  escultor.linha('#d3d8d6', [52, 5], [59, 4]);
  escultor.peca('couro', [
    [59, 8],
    [66, 11],
    [60, 20],
    [55, 17],
  ]);
  escultor.detalhe('#8a6a48', 60, 12, 2, 1);
  escultor.detalhe('#8a6a48', 58, 16, 1, 1);
  escultor.detalhe('#26252c', 51, 5); // rebites
  escultor.detalhe('#26252c', 51, 17);
  if (!comMao) return;

  // Mão de osso fechada no cabo: fica aqui para girar junto com a pá
  escultor.vazio('#6d614c', [
    [7, 7],
    [16, 7],
    [16, 15],
    [7, 15],
  ]);
  for (const x of [7, 10, 13]) {
    escultor.peca(
      'osso',
      [
        [x, 7],
        [x + 2, 7],
        [x + 2, 15],
        [x, 15],
      ],
      0.6,
    );
    escultor.detalhe('#8f8060', x, 10, 2, 1); // junta do dedo
  }
}

/* ==================== MORTE ==================== */

/**
 * O manto murcha e mostra os ossos que segurava; os ossos caem e tudo vira pó.
 * Só a pá sobra, ao lado de um montinho. "queda" vai de 0 a 1.
 */
function desenharMorte(escultor, queda) {
  const INICIO_DO_PO = 0.48;
  /** Quanto uma peça já caiu. Todas chegam ao chão antes de o pó começar. */
  const cair = (atraso) => cairComQuique((queda - atraso) / (INICIO_DO_PO - atraso));

  const murcha = Math.min(1, queda / 0.34) ** 2;
  escultor.achatar({ chao: CHAO, centro: 25, parte: murcha }, () => {
    desenharManto(escultor, POSE_PADRAO);
    desenharCapaDosOmbros(escultor);
    desenharCapuz(escultor);
  });
  if (queda > 0.14) desenharOssosDoCorpo(escultor, cair);
  if (queda > 0.04) desenharCranio(escultor, cair(0.16));

  const parteDePo = Math.max(0, (queda - INICIO_DO_PO) / (1 - INICIO_DO_PO));
  if (parteDePo > 0) {
    escultor.esfarelar(parteDePo, { topo: 38, chao: CHAO });
    desenharMonteDePo(escultor, {
      centro: 26,
      chao: CHAO,
      largura: 32,
      altura: 8,
      parte: parteDePo,
    });
  }
  desenharPaCaindo(escultor, cairComQuique(queda / 0.5));
}

function desenharOssosDoCorpo(escultor, cair) {
  // Costelas e espinha: descem juntas e tombam
  const tronco = cair(0.06);
  escultor.mover({ x: -5 * tronco, y: 16 * tronco, angulo: -1.1 * tronco, pivo: [28, 34] }, () => {
    escultor.haste('osso', [27, 25], [27, 44], 2.2, -0.4);
    for (const y of [28, 31, 34, 37]) {
      escultor.haste('osso', [23, y + 1], [33, y], 1.7);
    }
  });

  // Ossos compridos: um de cada lado
  for (const { de, para, angulo, atraso } of [
    { de: [36, 33], para: [40, 54], angulo: 1.3, atraso: 0.04 },
    { de: [21, 44], para: [13, 54], angulo: -1.2, atraso: 0.1 },
    { de: [32, 45], para: [33, 55], angulo: 1.75, atraso: 0.12 },
  ]) {
    const parte = cair(atraso);
    const movimento = {
      x: misturar(de[0], para[0], parte),
      y: misturar(de[1], para[1], parte),
      angulo: angulo * parte,
    };
    escultor.mover(movimento, () => {
      escultor.haste('osso', [0, -6], [0, 6], 2.6);
      escultor.disco('osso', 0, -6, 2, 0.3);
      escultor.disco('osso', 0, 6, 2);
    });
  }
}

/** O crânio que a escuridão escondia: cai por último, para a frente. */
function desenharCranio(escultor, parte) {
  escultor.mover({ x: 3 * parte, y: 33 * parte, angulo: 0.5 * parte, pivo: [33, 16] }, () => {
    escultor.peca(
      'osso',
      [
        [27, 14],
        [30, 10],
        [36, 10],
        [39, 14],
        [38, 19],
        [36, 22],
        [31, 22],
        [28, 19],
      ],
      0.4,
    );
    escultor.detalhe(VAZIO, 30, 14, 3, 3);
    escultor.detalhe(VAZIO, 35, 14, 3, 3);
    escultor.detalhe(VAZIO, 34, 18);
    for (const x of [32, 34, 36]) escultor.detalhe('#5b4a3a', x, 20, 1, 2);
  });
}

/** Montinho que cresce enquanto o corpo se desfaz. O Zumbi usa o mesmo. */
export function desenharMonteDePo(escultor, { centro, chao, largura, altura, parte }) {
  const metade = (largura / 2) * Math.min(1, 0.4 + parte);
  const topo = chao - altura * parte;
  escultor.peca('po', [
    [centro - metade, chao],
    [centro - metade * 0.6, misturar(chao, topo, 0.5)],
    [centro - metade * 0.1, topo],
    [centro + metade * 0.35, misturar(chao, topo, 0.7)],
    [centro + metade, chao],
  ]);
}

/** Escorrega do ombro e deita na frente dele. "parte" vai de 0 (no ombro) a 1. */
function desenharPaCaindo(escultor, parte) {
  // No ombro ela é desenhada virada, como o renderizador faz ao apontar para trás.
  const movimento = {
    x: misturar(46, 45, parte),
    y: misturar(33, CHAO - 1, parte),
    angulo: misturar(-2.7, -Math.PI, parte),
  };
  const espessura = misturar(1, 0.5, parte); // deitada, a lâmina é vista quase de lado
  escultor.mover(movimento, () => {
    escultor.comMovimento(
      ([x, y]) => [x - 11, (11 - y) * espessura],
      () => desenharPa(escultor, { comMao: false }),
    );
  });
}

/* ==================== ANIMAÇÕES ==================== */

export const ANIMACOES_DO_COVEIRO = {
  parado: criarCiclo(6, (fase) => {
    const respiro = Math.sin(fase * Math.PI * 2);
    return { vento: respiro * 0.5, descer: respiro > 0.3 ? 1 : 0 };
  }),
  andar: criarCiclo(8, (fase) => ({
    passo: Math.sin(fase * Math.PI * 2),
    vento: -0.6 + Math.cos(fase * Math.PI * 2) * 0.6,
  })),
  trancoParaTras: [
    { inclinacao: -3, vento: 1 },
    { inclinacao: -1.5, vento: 0.5 },
  ],
  trancoParaFrente: [
    { inclinacao: 3, vento: -1 },
    { inclinacao: 1.5, vento: -0.5 },
  ],
  morrer: criarSequencia(20, (queda) => ({ queda })),
};

export const PA = {
  largura: 68,
  altura: 22,
  cabo: { x: 11, y: 11 }, // a mão segura perto da ponta do cabo
  apoio: { x: 10, y: -3.5 }, // onde a mão fica, à frente do corpo
  // Ângulos com o Coveiro olhando para a direita: 0 = para a frente
  poses: {
    noOmbro: -2.7, // atravessada no ombro, com a lâmina para trás e para cima
    noChao: 0.5,
  },
  quadros: [{}],
  desenhar: desenharPa,
};
