/**
 * GUARDIÃO OCO: uma armadura vazia, rachada e cheia de musgo, atrás de um escudo
 * de pedra mais alto que ela. A luz fria que a move vaza pelas fendas: quanto
 * menos vida, mais fendas.
 *
 * O corpo tem 52 x 60, olha para a direita e pisa em y = 57. O escudo é uma arma:
 * no jogo ele fica à frente ou atrás do corpo, conforme o lado para onde o
 * Guardião está virado (renderizador.js). Só na morte entra no desenho do corpo.
 */

import {
  cairComQuique,
  calcularDobra,
  calcularPasso,
  criarCiclo,
  criarSequencia,
  misturar,
} from '../escultor.js';

const CHAO = 57;
const VAZIO = '#0b0e15';
const LUZ = '#7fd0e8';
const LUZ_FORTE = '#e2faff';

export const CORPO_DO_GUARDIAO = { largura: 52, altura: 60, margem: 36, margemDeCima: 30 };

/** O que uma pose tem quando ninguém diz o contrário. */
const POSE_PADRAO = {
  fase: null, // momento do passo, de 0 a 1; null = parado
  inclinacao: 0, // positivo = curvado para a frente
  descer: 0, // quanto o tronco abaixa
  folga: 0, // as peças soltas balançam em volta do lugar delas, de -1 a 1
  mao: [41, 37],
  peitoAberto: 0, // de 0 a 1: quanto a luz do peito aparece
  rachaduras: 0, // de 0 a 2: aumenta quando ele perde vida
};

export function desenharGuardiao(escultor, poseParcial) {
  const pose = { ...POSE_PADRAO, ...poseParcial };
  if (pose.queda !== undefined) {
    desenharMorte(escultor, pose);
    return;
  }
  const dobra = { base: 46, quantidade: pose.inclinacao, descer: pose.descer };

  escultor.inclinar(dobra, () => desenharCapa(escultor, pose.folga));
  desenharPernas(escultor, pose);
  escultor.inclinar(dobra, () => {
    desenharBracoDeTras(escultor, pose.folga);
    desenharPeitoral(escultor, pose);
    solto(escultor, pose.folga, 1.2, () => desenharElmo(escultor, pose.rachaduras));
    solto(escultor, -pose.folga, 1, () => desenharOmbreira(escultor, pose.rachaduras));
  });
  desenharBracoDoEscudo(escultor, pose);
}

/** Peça que não está presa a nada: sobe e desce um pouco, fora do ritmo do corpo. */
function solto(escultor, folga, alcance, desenhar) {
  escultor.mover({ x: folga * alcance * 0.4, y: folga * alcance }, desenhar);
}

/* ==================== PARTES DO CORPO ==================== */

function desenharCapa(escultor, folga) {
  escultor.peca('panoFrio', [
    [14, 22],
    [26, 20],
    [22, 44],
    [18 + folga, 52],
    [14, 45],
    [7 + folga * 2, 51],
    [9, 32],
  ]);
}

function desenharPernas(escultor, { fase, descer, rachaduras }) {
  let peDeTras = [33, CHAO];
  let peDaFrente = [21, CHAO];
  if (fase !== null) {
    // Passo duro: curto, reto e com o pé batendo no chão.
    const passo = calcularPasso(fase, 4.5, 3);
    const outroPasso = calcularPasso(fase + 0.5, 4.5, 3);
    peDeTras = [32 + passo.x, CHAO + passo.y];
    peDaFrente = [21 + outroPasso.x, CHAO + outroPasso.y];
  }
  desenharPerna(escultor, [31, 41 + descer], peDeTras, -0.7);
  desenharPerna(escultor, [21, 41 + descer], peDaFrente, 0);
  if (rachaduras < 1) return;
  const [x, y] = peDaFrente;
  desenharFenda(escultor, [
    [x - 2, y - 13],
    [x + 1, y - 10],
    [x - 1, y - 7],
    [x + 1, y - 5],
    [x - 2, y - 8],
    [x - 1, y - 10],
  ]);
}

function desenharPerna(escultor, quadril, pe, claridade) {
  const tornozelo = [pe[0], pe[1] - 3];
  const joelho = calcularDobra(quadril, tornozelo, 7);
  escultor.haste('armaduraOca', quadril, joelho, 9, claridade - 0.3);
  escultor.haste('armaduraOca', joelho, tornozelo, 8.5, claridade);
  escultor.disco('armaduraOca', joelho[0] + 1, joelho[1], 3.6, claridade + 0.6);
  escultor.peca(
    'armaduraOca',
    [
      [pe[0] - 5, pe[1] - 4],
      [pe[0] + 3, pe[1] - 4],
      [pe[0] + 7, pe[1]],
      [pe[0] - 5, pe[1]],
    ],
    claridade,
  );
}

function desenharBracoDeTras(escultor, folga) {
  escultor.haste('malha', [17, 27], [13 + folga, 36], 6);
  escultor.haste('armaduraOca', [13 + folga, 35], [16 + folga, 43], 6.5, -0.4);
}

function desenharPeitoral(escultor, { peitoAberto, rachaduras, folga, apagado = false }) {
  // Saia de malha, por baixo das placas
  escultor.peca('malha', [
    [16, 39],
    [36, 39],
    [37, 47],
    [31, 45],
    [27, 49],
    [21, 45],
    [15, 48],
  ]);
  escultor.peca('armaduraOca', [
    [13, 21],
    [38, 21],
    [39, 34],
    [35, 43],
    [16, 43],
    [12, 33],
  ]);
  // Placa da frente, mais clara, e as lâminas da cintura
  escultor.peca(
    'armaduraOca',
    [
      [28, 22],
      [37, 22],
      [38, 32],
      [31, 36],
    ],
    0.7,
  );
  for (const y of [38, 41]) {
    escultor.linha('#20262f', [16, y], [35, y]);
    escultor.linha('#a9b7bf', [17, y + 1], [34, y + 1]);
  }

  // Fenda do peito, que se abre quando a guarda cai
  const abrir = peitoAberto * 3 + rachaduras;
  escultor.vazio(VAZIO, [
    [21 - abrir * 0.6, 22],
    [28 + abrir, 24],
    [25 + abrir, 30],
    [30 + abrir, 35],
    [22, 41],
    [19 - abrir * 0.6, 33],
    [22 - abrir, 29],
  ]);
  const miolo = [
    [23 - abrir * 0.5, 25],
    [26 + abrir * 0.8, 26],
    [24 + abrir * 0.6, 30],
    [27 + abrir * 0.8, 34],
    [23, 38],
    [21 - abrir * 0.4, 33],
    [23 - abrir * 0.5, 30],
  ];
  if (!apagado) desenharFenda(escultor, miolo, 1 + peitoAberto);

  if (rachaduras >= 1) {
    escultor.linha(LUZ, [31, 28], [34, 31]);
    escultor.linha(LUZ, [34, 31], [33, 36]);
  }
  if (rachaduras >= 2) {
    escultor.linha(LUZ, [15, 26], [18, 31]);
    escultor.linha(LUZ, [18, 31], [16, 36]);
    escultor.linha(LUZ, [32, 24], [36, 25]);
  }

  // Musgo que escorre do ombro, e a corrente partida na cintura
  escultor.peca('musgo', [
    [13, 21],
    [21, 21],
    [19, 25],
    [17, 24],
    [16, 29],
    [13, 26],
  ]);
  desenharCorrente(escultor, [32, 41], [34 + folga * 2, 52]);
  desenharCorrente(escultor, [18, 42], [17 - folga * 2, 49]);
}

/** Luz que sai de dentro: clara no meio e azul na borda. */
function desenharFenda(escultor, pontos, forca = 1) {
  escultor.vazio(LUZ, pontos);
  if (forca <= 1) return;
  const centro = [
    pontos.reduce((soma, [x]) => soma + x, 0) / pontos.length,
    pontos.reduce((soma, [, y]) => soma + y, 0) / pontos.length,
  ];
  escultor.vazio(
    LUZ_FORTE,
    pontos.map(([x, y]) => [misturar(x, centro[0], 0.45), misturar(y, centro[1], 0.25)]),
  );
}

function desenharCorrente(escultor, inicio, fim) {
  const ELOS = 5;
  for (let i = 0; i <= ELOS; i++) {
    const x = misturar(inicio[0], fim[0], i / ELOS);
    const y = misturar(inicio[1], fim[1], i / ELOS);
    if (i % 2 === 0) escultor.detalhe('#b9bdb8', x, y, 2, 1);
    else escultor.detalhe('#6d6f76', x, y, 1, 2);
  }
}

function desenharOmbreira(escultor, rachaduras) {
  escultor.disco('armaduraOca', 15, 24, 6.4, 0.3);
  escultor.peca(
    'armaduraOca',
    [
      [9, 25],
      [21, 25],
      [20, 30],
      [10, 30],
    ],
    -0.3,
  );
  escultor.detalhe('#d6e4e8', 13, 20, 2, 1);
  escultor.peca('musgo', [
    [10, 20],
    [17, 18],
    [16, 22],
    [13, 21],
    [12, 25],
    [9, 24],
  ]);
  if (rachaduras >= 1) escultor.linha(LUZ, [16, 22], [18, 28]);
}

/** Elmo fechado, com a crista quebrada. Dentro dele só há luz. */
function desenharElmo(escultor, rachaduras, corDosOlhos = '#8fe0f5') {
  escultor.peca(
    'armaduraOca',
    [
      [18, 11],
      [17, 3],
      [21, 0],
      [25, 2],
      [27, 1],
      [27, 6],
    ],
    -0.8,
  );
  escultor.peca('armaduraOca', [
    [18, 9],
    [24, 5],
    [33, 5],
    [37, 11],
    [36, 21],
    [29, 25],
    [19, 22],
  ]);
  escultor.peca(
    'armaduraOca',
    [
      [28, 6],
      [33, 6],
      [36, 11],
      [30, 12],
    ],
    0.8,
  );
  escultor.linha('#20262f', [24, 6], [25, 23]); // emenda das duas metades
  escultor.vazio(VAZIO, [
    [25, 13],
    [37, 13],
    [37, 16],
    [25, 16],
  ]);
  for (const x of [28, 31, 34]) escultor.linha('#20262f', [x, 18], [x, 22]);
  escultor.peca('musgo', [
    [18, 9],
    [23, 6],
    [22, 10],
    [20, 15],
    [18, 13],
  ]);
  if (!corDosOlhos) return;
  escultor.detalhe(corDosOlhos, 28, 14, 2, 1);
  escultor.detalhe(corDosOlhos, 33, 14, 2, 1);
  escultor.marcar('olhos', 32, 14);
  if (rachaduras < 2) return;
  escultor.linha(LUZ, [27, 6], [29, 9]);
  escultor.linha(LUZ, [29, 9], [28, 12]);
  escultor.linha(LUZ, [21, 16], [24, 20]);
}

function desenharBracoDoEscudo(escultor, { inclinacao, descer, mao }) {
  const ombro = [36 + inclinacao * 0.6, 26 + descer];
  const cotovelo = calcularDobra(ombro, mao, 7, -1);
  escultor.haste('malha', ombro, cotovelo, 6.4, 0.3);
  escultor.haste('armaduraOca', cotovelo, mao, 6.4, 0.3);
  escultor.disco('armaduraOca', ombro[0], ombro[1] - 1, 5.6, 0.6);
  escultor.disco('armaduraOca', mao[0], mao[1], 3.4, 0.5);
}

/* ==================== ESCUDO ==================== */

/** Lajes de baixo para cima: altura da base, largura (1 = a maior) e quanto pende. */
const LAJES = [
  { y: 0, parte: 0.92, pende: 2 },
  { y: -11, parte: 1, pende: -4 },
  { y: -23, parte: 0.88, pende: 5 },
  { y: -34, parte: 0.8, pende: -5 },
  { y: -45, parte: 0.86, pende: 5 },
  { y: -56, parte: 0.98, pende: -3 },
];

/**
 * Torre de lajes tortas, encavaladas, presa por duas cintas de ferro. "largura"
 * muda com o lado de onde ele é visto; "costas" mostra o lado de dentro, com a
 * alça. O ponto (0, 0) é o meio da base.
 */
function desenharEscudo(escultor, { largura, costas = false, deLado = false }) {
  const metade = largura / 2;
  const sombra = costas ? -1.2 : 0;

  // Miolo: a silhueta torcida, mais estreita no meio e com um bico no topo
  escultor.peca(
    'pedraLascada',
    [
      [-metade * 0.9, 0],
      [-metade * 0.95, -14],
      [-metade * 0.75, -36],
      [-metade, -62],
      [-metade * 0.85, -67],
      [-metade * 0.15, -78],
      [metade * 0.9, -65],
      [metade * 0.98, -56],
      [metade * 0.78, -34],
      [metade, -12],
      [metade * 0.85, 1],
    ],
    sombra - 0.6,
  );

  // De cima para baixo: cada laje cobre o pé da de cima, com a beirada quebrada.
  for (const { y, parte, pende } of [...LAJES].reverse()) {
    const meia = metade * parte;
    // Sombra que a laje de cima faz nesta
    escultor.linha('#14171a', [-meia * 0.9, y - 11 - pende], [-meia * 0.2, y - 14]);
    escultor.linha('#14171a', [-meia * 0.2, y - 14], [meia * 0.9, y - 10 + pende]);
    escultor.peca(
      'pedraLascada',
      [
        [-meia - 1, y - pende],
        [-meia * 0.9, y - 10 - pende],
        [-meia * 0.2, y - 13],
        [meia * 0.9, y - 9 + pende],
        [meia + 1, y + pende],
        [meia * 0.55, y - 2 + pende * 0.6],
        [meia * 0.2, y + 2],
        [-meia * 0.35, y - 1 - pende * 0.3],
      ],
      sombra + (pende > 0 ? 0.35 : -0.1),
    );
  }

  if (costas) {
    escultor.haste('madeira', [-metade * 0.7, -26], [metade * 0.7, -26], 3);
    escultor.haste('madeira', [-metade * 0.7, -46], [metade * 0.7, -46], 3);
    escultor.haste('couro', [-3, -44], [-3, -28], 3);
    return;
  }

  // Cunha clara do topo e as fendas que descem por toda a face
  escultor.peca(
    'pedraLascada',
    [
      [-metade * 0.8, -66],
      [-metade * 0.15, -77],
      [metade * 0.1, -64],
      [-metade * 0.3, -58],
    ],
    1,
  );
  if (!deLado) {
    const fenda = [
      [metade * 0.1, -64],
      [-metade * 0.1, -52],
      [metade * 0.25, -41],
      [0, -30],
      [metade * 0.2, -20],
    ];
    fenda.slice(1).forEach((ponto, indice) => escultor.linha('#15181b', fenda[indice], ponto));
  }

  // Cintas de ferro com rebites, e a corrente que arrebentou
  for (const y of [-16, -52]) {
    escultor.haste('ferroVelho', [-metade * 0.95, y - 1], [metade * 0.95, y + 2], 3.6);
    for (const lado of [-0.7, 0, 0.7]) escultor.detalhe('#d9ddd8', lado * metade, y);
  }
  desenharCorrente(escultor, [metade * 0.6, -51], [metade * 0.5, -37]);

  escultor.peca('musgo', [
    [-metade * 0.95, -64],
    [-metade * 0.45, -71],
    [-metade * 0.3, -63],
    [-metade * 0.6, -61],
    [-metade * 0.8, -54],
  ]);
  escultor.peca('musgo', [
    [metade * 0.1, 0],
    [metade * 0.45, -6],
    [metade * 0.95, -10],
    [metade * 0.9, 1],
  ]);
}

/* ==================== MORTE ==================== */

/**
 * A luz escapa pelo elmo; sem ela, a armadura desaba peça por peça. O escudo
 * fica de pé sozinho e cai por último, em cima dos restos.
 */
function desenharMorte(escultor, { queda }) {
  /** Quanto uma peça já caiu. Todas terminam antes de o escudo tombar. */
  const cair = (atraso) => cairComQuique((queda - atraso) / 0.32);
  const temLuz = queda < 0.3;

  if (queda < 0.42) desenharLuzEscapando(escultor, queda / 0.42);

  const pecas = [
    {
      atraso: 0.26,
      para: [-9, 13],
      angulo: -1.4,
      pivo: [15, 36],
      desenhar: () => desenharBracoDeTras(escultor, 0),
    },
    {
      atraso: 0.4,
      para: [-5, 4],
      angulo: -1.25,
      pivo: [21, 49],
      desenhar: () => desenharPerna(escultor, [21, 41], [21, CHAO], 0),
    },
    {
      atraso: 0.44,
      para: [4, 4],
      angulo: 1.2,
      pivo: [32, 49],
      desenhar: () => desenharPerna(escultor, [31, 41], [33, CHAO], -0.5),
    },
    {
      atraso: 0.34,
      para: [0, 15],
      angulo: 0.12,
      pivo: [26, 34],
      desenhar: () =>
        desenharPeitoral(escultor, {
          peitoAberto: temLuz ? 1 : 0,
          rachaduras: temLuz ? 2 : 0,
          folga: 0,
          apagado: !temLuz,
        }),
    },
    {
      atraso: 0.24,
      para: [-8, 26],
      angulo: -0.9,
      pivo: [15, 24],
      desenhar: () => desenharOmbreira(escultor, 0),
    },
    {
      atraso: 0.3,
      para: [9, 24],
      angulo: 0.9,
      pivo: [38, 28],
      desenhar: () => desenharBracoDoEscudo(escultor, POSE_PADRAO),
    },
    {
      atraso: 0.2,
      para: [-14, 36],
      angulo: -0.8,
      pivo: [28, 14],
      desenhar: () => desenharElmo(escultor, 0, temLuz ? LUZ_FORTE : null),
    },
  ];
  for (const { atraso, para, angulo, pivo, desenhar } of pecas) {
    const parte = cair(atraso);
    escultor.mover(
      { x: para[0] * parte, y: para[1] * parte, angulo: angulo * parte, pivo },
      desenhar,
    );
  }

  // O escudo ainda fica um instante de pé, sozinho, antes de tombar.
  const tombo = Math.max(0, (queda - 0.72) / 0.28);
  escultor.mover({ x: 47 + 3 * tombo, y: CHAO + 1, angulo: -1.5 * cairComQuique(tombo) }, () =>
    desenharEscudo(escultor, { largura: 17, deLado: true }),
  );
}

/** Coluna de luz que sobe do elmo, afina e some. "parte" vai de 0 a 1. */
function desenharLuzEscapando(escultor, parte) {
  const largura = 6 * (1 - parte) + 1;
  const base = misturar(8, -14, Math.max(0, parte - 0.5) * 2);
  const topo = misturar(4, -26, Math.min(1, parte * 2.2));
  escultor.vazio(LUZ, [
    [28 - largura, base],
    [28 - largura * 0.5, topo],
    [28 + largura * 0.5, topo - 3],
    [28 + largura, base],
  ]);
  escultor.vazio(LUZ_FORTE, [
    [28 - largura * 0.4, base],
    [28, topo + 3],
    [28 + largura * 0.4, base],
  ]);
}

/* ==================== ANIMAÇÕES ==================== */

const ANIMACOES_INTEIRO = {
  parado: criarCiclo(6, (fase) => {
    const respiro = Math.sin(fase * Math.PI * 2);
    return { folga: respiro * 0.7, descer: respiro > 0.3 ? 1 : 0 };
  }),
  andar: criarCiclo(8, (fase) => {
    // O tranco de cada pisada sacode as peças soltas.
    const pisada = Math.abs(Math.sin(fase * Math.PI * 2));
    return {
      fase,
      descer: pisada > 0.7 ? 0 : 1,
      inclinacao: 1,
      folga: Math.cos(fase * Math.PI * 4),
    };
  }),
  // Encolhe atrás do escudo
  preparar: criarSequencia(4, (parte) => ({
    inclinacao: misturar(1, 5, parte),
    descer: misturar(1, 7, parte),
    mao: [41, misturar(37, 41, parte)],
    folga: parte % 0.5 === 0 ? 0.5 : -0.5,
  })),
  investir: criarCiclo(4, (fase) => ({
    fase,
    inclinacao: 11,
    descer: 4,
    mao: [45, 38],
    folga: Math.sin(fase * Math.PI * 2),
  })),
  // O escudo pesa, o corpo pende e o peito fica exposto
  recuperar: criarSequencia(6, (parte) => {
    const cansaco = Math.sin(Math.min(1, parte * 1.6) * Math.PI * 0.5) * (parte < 0.9 ? 1 : 0.4);
    return {
      inclinacao: misturar(6, -4, cansaco),
      descer: 2 * cansaco,
      mao: [misturar(43, 42, cansaco), misturar(38, 44, cansaco)],
      peitoAberto: cansaco,
      folga: Math.sin(parte * 9) * 0.8,
    };
  }),
  trancoParaTras: [
    { inclinacao: -4, folga: 1.4 },
    { inclinacao: -2, folga: -1 },
  ],
  trancoParaFrente: [
    { inclinacao: 5, descer: 1, folga: 1.4 },
    { inclinacao: 3, descer: 1, folga: -1 },
  ],
};

/** Repete tudo para o corpo mais rachado: "andar" vira "andarRachado1". */
function criarVersaoRachada(rachaduras) {
  return Object.fromEntries(
    Object.entries(ANIMACOES_INTEIRO).map(([nome, poses]) => [
      `${nome}Rachado${rachaduras}`,
      poses.map((pose) => ({ ...pose, rachaduras })),
    ]),
  );
}

export const ANIMACOES_DO_GUARDIAO = {
  ...ANIMACOES_INTEIRO,
  ...criarVersaoRachada(1),
  ...criarVersaoRachada(2),
  morrer: criarSequencia(22, (queda) => ({ queda })),
};

/** Nomes de dois dos quadros abaixo. */
export const QUADRO_DO_ESCUDO = { DE_LADO: 2, MEIO_DE_FRENTE: 3 };

/** Um quadro para cada lado de onde o escudo pode ser visto (ver posicionarEscudo). */
export const ESCUDO = {
  largura: 52,
  altura: 88,
  cabo: { x: 26, y: 84 }, // o meio da base
  quadros: [
    { largura: 34, costas: true }, // virado para o alto da tela
    { largura: 28, costas: true },
    { largura: 18, deLado: true },
    { largura: 28 },
    { largura: 34 }, // virado para baixo, de frente para quem joga
  ],
  desenhar(escultor, opcoes) {
    escultor.mover({ x: 26, y: 84 }, () => desenharEscudo(escultor, opcoes));
  },
};
