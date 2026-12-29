/**
 * CARNEIRO DO SINO: um carneiro morto que guia o rebanho, com um sino de bronze
 * pendurado no pescoço. No código o tipo dele é "sineiro".
 *
 * Foge do jogador. De tempos em tempos para, levanta a cabeça e a desce de uma
 * vez, para o sino bater. Quando morre, vira pó e sobram a caveira e o sino.
 *
 * O corpo tem 70 x 60, olha para a direita e pisa em y = 57. Uma "pose" diz onde
 * cada parte está; as poses de cada animação ficam no fim do arquivo.
 */

import {
  cairComQuique,
  calcularDobra,
  calcularPasso,
  criarCiclo,
  criarSequencia,
  misturar,
} from '../escultor.js';
import { desenharMonteDePo } from './coveiro.js';

const CHAO = 57;
const ESCURO = '#0d0a0d';
const FOGO_DO_OLHO = '#ff5a3c';

export const CORPO_DO_CARNEIRO = {
  largura: 70,
  altura: 60,
  margem: 16,
  meiaSombra: 15, // o corpo é comprido, então a sombra comum ficaria pequena
};

/** Onde o pescoço gira e onde o sino fica preso, na coleira. */
const BASE_DO_PESCOCO = [42, 22];
const ARGOLA = [49, 23];

/** O que uma pose tem quando ninguém diz o contrário. Ângulos em radianos. */
const POSE_PADRAO = {
  patas: null, // deslocamento de cada pata (ver calcularPatas); null = parado
  descer: 0, // quanto o corpo abaixa
  corpo: 0, // positivo = frente do corpo mais baixa
  cabeca: 0, // positivo = cabeça mais baixa
  sino: -0.12, // positivo = boca do sino para trás
  rabo: 0, // quanto o rabo sobe
  olhoAceso: true,
};

export function desenharCarneiro(escultor, poseParcial) {
  if (poseParcial.queda !== undefined) {
    desenharMorte(escultor, poseParcial.queda);
    return;
  }
  const pose = { ...POSE_PADRAO, ...poseParcial };
  const patas = pose.patas ?? PATAS_PARADAS;

  desenharPata(escultor, patas.trasDoFundo, pose, -0.9);
  desenharPata(escultor, patas.frenteDoFundo, pose, -0.9);
  escultor.mover({ y: pose.descer, angulo: pose.corpo, pivo: [24, 34] }, () => {
    desenharCorpo(escultor, pose.rabo);
  });
  desenharPata(escultor, patas.tras, pose, 0.2);
  desenharPata(escultor, patas.frente, pose, 0.2);
  escultor.mover({ y: pose.descer, angulo: pose.corpo, pivo: [24, 34] }, () => {
    desenharPescoco(escultor, pose);
  });
}

/* ==================== PATAS ==================== */

/** "quadril" é onde a pata nasce no corpo; "pe", onde ela pisa quando parada. */
const PATAS_PARADAS = {
  trasDoFundo: { quadril: [15, 40], pe: [14, CHAO] },
  frenteDoFundo: { quadril: [36, 41], pe: [36, CHAO] },
  tras: { quadril: [9, 40], pe: [7, CHAO] },
  frente: { quadril: [31, 41], pe: [30, CHAO] },
};

function desenharPata(escultor, { quadril, pe }, { descer, corpo }, claridade) {
  const TAMANHO_DO_OSSO = 8;
  // O quadril acompanha o balanço do corpo; o pé é o passo que manda.
  const balanco = (quadril[0] - 24) * Math.sin(corpo);
  const inicio = [quadril[0], quadril[1] + descer + balanco];
  const tornozelo = [pe[0], pe[1] - 3];
  const joelho = calcularDobra(inicio, tornozelo, TAMANHO_DO_OSSO);

  escultor.haste('osso', inicio, joelho, 4.6, claridade);
  escultor.haste('osso', joelho, tornozelo, 2.8, claridade);
  escultor.disco('osso', joelho[0], joelho[1], 1.8, claridade + 0.2);
  escultor.peca(
    'casco',
    [
      [pe[0] - 2, pe[1] - 4],
      [pe[0] + 2, pe[1] - 4],
      [pe[0] + 4, pe[1]],
      [pe[0] - 3, pe[1]],
    ],
    claridade > 0 ? 0.6 : 0,
  );
}

/** Soma um passo a cada pata. "fases" diz em que momento do passo cada uma está. */
function calcularPatas(fase, fases, comprimento, altura) {
  return Object.fromEntries(
    Object.entries(PATAS_PARADAS).map(([nome, { quadril, pe }]) => {
      const passo = calcularPasso(fase + fases[nome], comprimento, altura);
      return [nome, { quadril, pe: [pe[0] + passo.x, pe[1] + passo.y] }];
    }),
  );
}

/* ==================== CORPO ==================== */

/** Lã suja e embolada, com um rombo que mostra as costelas. */
function desenharCorpo(escultor, rabo) {
  escultor.peca(
    'la',
    [
      [6, 27],
      [1, 30 - rabo],
      [0, 37 - rabo * 2],
      [5, 34],
    ],
    -0.4,
  );
  escultor.peca('la', [
    [4, 27],
    [9, 20],
    [18, 17],
    [29, 16],
    [40, 13],
    [46, 19],
    [46, 32],
    [40, 42],
    [33, 44],
    [28, 42],
    [22, 45],
    [15, 42],
    [8, 44],
    [3, 37],
  ]);
  desenharCostelas(escultor);
  // Tufos pendurados na barriga
  for (const [x, y] of [
    [11, 42],
    [22, 43],
    [34, 42],
  ]) {
    escultor.peca(
      'la',
      [
        [x - 2, y],
        [x + 3, y],
        [x, y + 5],
      ],
      -0.6,
    );
  }
}

function desenharCostelas(escultor) {
  escultor.vazio(ESCURO, [
    [15, 27],
    [21, 24],
    [30, 26],
    [31, 35],
    [24, 39],
    [16, 36],
  ]);
  for (const x of [17, 20.5, 24, 27.5]) {
    escultor.haste('osso', [x, 26], [x + 1.5, 37], 1.9, 0.2);
  }
}

/** Pescoço, coleira, sino e cabeça: tudo que se mexe quando ele badala. */
function desenharPescoco(escultor, { cabeca, sino, olhoAceso }) {
  escultor.mover({ angulo: cabeca, pivo: BASE_DO_PESCOCO }, () => {
    escultor.peca(
      'la',
      [
        [35, 14],
        [45, 5],
        [54, 9],
        [53, 22],
        [45, 31],
        [36, 27],
      ],
      0.4,
    );
    escultor.haste('couro', [39, 28], [54, 20], 4, 0.6);
    for (const [x, y] of [
      [42, 26],
      [46, 24],
      [50, 22],
    ])
      escultor.detalhe('#e6e8df', x, y); // rebites
    // O sino pende pelo peso: desconta o giro da cabeça e balança sozinho.
    escultor.mover({ x: ARGOLA[0], y: ARGOLA[1], angulo: sino - cabeca }, () => {
      desenharSino(escultor, sino);
    });
    desenharCabeca(escultor, olhoAceso);
  });
}

/** Desenhado a partir da argola, que fica em (0, 0). A boca fica embaixo. */
function desenharSino(escultor, balanco = 0) {
  const TOPO = 4;
  const BOCA = 26;
  escultor.haste('ferroVelho', [0, 0], [0, 5], 3);

  // O badalo atrasa em relação ao sino, então aparece do lado contrário.
  const badalo = 3 + balanco * 8;
  escultor.haste('ferroVelho', [0, BOCA - 2], [badalo, BOCA + 3], 2, -0.8);
  escultor.disco('ferroVelho', badalo, BOCA + 3, 2.6);

  // Metade direita do contorno, de cima para baixo; a esquerda é o espelho.
  const metade = [
    [3.3, TOPO],
    [5.5, TOPO + 1],
    [7.4, TOPO + 4],
    [8, TOPO + 10],
    [9.1, TOPO + 14.5],
    [11, TOPO + 18],
    [13, BOCA - 1],
    [13, BOCA],
  ];
  const espelho = metade.map(([x, y]) => [-x, y]).reverse();
  escultor.peca('bronze', [...metade, ...espelho]);
  escultor.vazio('#1a0f0c', [
    [-10.5, BOCA],
    [10.5, BOCA],
    [7, BOCA + 2],
    [-7, BOCA + 2],
  ]);

  // Frisos e o reflexo comprido do metal
  for (const [y, largura] of [
    [TOPO + 4.5, 7],
    [TOPO + 17.5, 10],
  ]) {
    escultor.linha('#4a2c17', [-largura, y], [largura, y]);
    escultor.linha('#f0cd7c', [-largura, y - 1], [largura * 0.3, y - 1]);
  }
  escultor.linha('#ffeeb8', [-4.7, TOPO + 6], [-5.5, TOPO + 13.5]);
}

/* ==================== CABEÇA ==================== */

function desenharCabeca(escultor, olhoAceso) {
  desenharChifre(escultor, 46, 5, 7, -0.8);

  // Mandíbula solta
  escultor.peca(
    'osso',
    [
      [50, 16],
      [62, 24],
      [60, 27],
      [52, 23],
      [48, 18],
    ],
    -0.7,
  );
  // Focinho comprido, com o vão do olho e o do nariz
  escultor.peca(
    'osso',
    [
      [47, 3],
      [54, 1],
      [59, 5],
      [65, 14],
      [67, 20],
      [63, 22],
      [57, 18],
      [49, 14],
    ],
    0.7,
  );
  escultor.vazio(ESCURO, [
    [53, 6],
    [58, 6],
    [59, 10],
    [56, 12],
    [53, 10],
  ]);
  escultor.vazio(ESCURO, [
    [62, 13],
    [65, 16],
    [66, 19],
    [63, 18],
  ]);
  escultor.linha('#8a7752', [59, 11], [61, 16]); // rachadura
  for (const [x, y] of [
    [56, 18],
    [58, 19],
    [60, 21],
  ])
    escultor.detalhe('#4b3b30', x, y, 1, 2); // dentes

  if (olhoAceso) {
    escultor.detalhe(FOGO_DO_OLHO, 55, 8, 2, 2);
    escultor.detalhe('#ffd0a0', 56, 8);
    escultor.marcar('olhos', 56, 9);
  }
  desenharChifre(escultor, 48, 8, 9.5, 0.4);
}

/** Espiral de anéis que afina até a ponta. */
function desenharChifre(escultor, x, y, raio, claridade) {
  const ANEIS = 26;
  const VOLTA = Math.PI * 2.1;
  for (let i = 0; i <= ANEIS; i++) {
    const parte = i / ANEIS;
    const angulo = -0.9 - parte * VOLTA;
    const distancia = raio * (1 - parte * 0.45);
    const espessura = Math.max(1, 3.9 * (1 - parte * 0.75));
    const sulco = i % 3 === 0 ? -0.9 : 0.2;
    escultor.disco(
      'chifre',
      x - 2 + Math.cos(angulo) * distancia,
      y + 2 + Math.sin(angulo) * distancia,
      espessura,
      claridade + sulco,
    );
  }
}

/* ==================== MORTE ==================== */

/**
 * As patas cedem, o corpo desaba e a lã vira pó com os ossos. A caveira e o sino
 * se soltam antes e ficam no chão. "queda" vai de 0 a 1.
 */
function desenharMorte(escultor, queda) {
  const INICIO_DO_PO = 0.45;
  const ALTURA_DA_BARRIGA = 12; // quanto o corpo desce até encostar no chão
  const tombo = cairComQuique(queda / 0.4);

  // As patas escorregam para os lados enquanto o corpo desce.
  const descer = ALTURA_DA_BARRIGA * tombo;
  const pose = { descer, corpo: 0.1 * tombo };
  for (const [nome, escorregao, claridade] of [
    ['trasDoFundo', -5, -0.9],
    ['frenteDoFundo', 7, -0.9],
    ['tras', -6, 0.2],
    ['frente', 8, 0.2],
  ]) {
    const { quadril, pe } = PATAS_PARADAS[nome];
    const peAgora = [pe[0] + escorregao * tombo, pe[1]];
    desenharPata(escultor, { quadril, pe: peAgora }, pose, claridade);
  }
  escultor.mover({ y: descer, angulo: pose.corpo, pivo: [24, 34] }, () => {
    desenharCorpo(escultor, 0);
  });

  const parteDePo = Math.max(0, (queda - INICIO_DO_PO) / (1 - INICIO_DO_PO));
  if (parteDePo > 0) {
    escultor.esfarelar(parteDePo, { topo: 26, chao: CHAO });
    desenharMonteDePo(escultor, {
      centro: 22,
      chao: CHAO,
      largura: 38,
      altura: 7,
      parte: parteDePo,
    });
  }

  // O sino bate no chão e tomba para a frente, com a boca virada para fora.
  const quedaDoSino = cairComQuique(queda / 0.5);
  escultor.mover(
    {
      x: misturar(ARGOLA[0], 45, quedaDoSino),
      y: misturar(ARGOLA[1], CHAO - 13, quedaDoSino),
      angulo: misturar(-0.12, -1.42, quedaDoSino),
    },
    () => desenharSino(escultor),
  );

  // A caveira cai por último, no lugar onde o corpo estava, e o olho se apaga.
  const quedaDaCaveira = cairComQuique((queda - 0.1) / 0.5);
  escultor.mover(
    {
      x: -24 * quedaDaCaveira,
      y: 35 * quedaDaCaveira,
      angulo: 0.12 * quedaDaCaveira,
      pivo: [52, 12],
    },
    () => desenharCabeca(escultor, queda < 0.35),
  );
}

/* ==================== ANIMAÇÕES ==================== */

/** Andando, as patas se alternam em cruz: a da frente com a de trás do outro lado. */
const FASES_DO_PASSO = { frente: 0, trasDoFundo: 0.1, frenteDoFundo: 0.5, tras: 0.6 };
/** No galope, as duas de trás empurram juntas e as duas da frente aparam. */
const FASES_DO_GALOPE = { tras: 0, trasDoFundo: 0.12, frente: 0.45, frenteDoFundo: 0.57 };

function criarPoseAndando(fase) {
  const balanco = Math.sin(fase * Math.PI * 2);
  return {
    patas: calcularPatas(fase, FASES_DO_PASSO, 4, 4),
    descer: Math.abs(balanco) > 0.7 ? 1 : 0,
    cabeca: balanco * 0.05,
    sino: -0.12 + balanco * 0.18,
  };
}

function criarPoseGalopando(fase) {
  const balanco = Math.sin(fase * Math.PI * 2);
  return {
    patas: calcularPatas(fase, FASES_DO_GALOPE, 8, 6),
    descer: -1.5 + balanco * 1.5,
    corpo: Math.cos(fase * Math.PI * 2) * 0.07,
    cabeca: 0.06 - balanco * 0.08,
    sino: Math.sin((fase - 0.15) * Math.PI * 2) * 0.42,
    rabo: 3 + balanco * 2,
  };
}

export const ANIMACOES_DO_CARNEIRO = {
  parado: criarCiclo(6, (fase) => {
    const respiro = Math.sin(fase * Math.PI * 2);
    return {
      descer: respiro > 0.3 ? 1 : 0,
      cabeca: respiro * 0.03,
      sino: -0.12 + respiro * 0.06,
      rabo: respiro > 0.6 ? 2 : 0,
    };
  }),
  andar: criarCiclo(8, criarPoseAndando),
  correr: criarCiclo(8, criarPoseGalopando),
  // Levanta a cabeça devagar e a desce de uma vez. O som sai no último quadro.
  badalar: [
    { cabeca: -0.12, sino: 0.05 },
    { cabeca: -0.26, sino: 0.25, descer: 1 },
    { cabeca: -0.38, sino: 0.5, descer: 1 },
    { cabeca: -0.42, sino: 0.65, descer: 1, rabo: 2 },
    { cabeca: -0.05, sino: 0.2 },
    { cabeca: 0.22, sino: -0.6, corpo: 0.05, rabo: 3 },
  ],
  trancoParaTras: [
    { cabeca: -0.22, corpo: -0.06, sino: 0.4, descer: 1 },
    { cabeca: -0.1, corpo: -0.03, sino: 0.1 },
  ],
  trancoParaFrente: [
    { cabeca: 0.2, corpo: 0.06, sino: -0.5, descer: 1, rabo: 3 },
    { cabeca: 0.1, corpo: 0.03, sino: -0.3, rabo: 1 },
  ],
  // Derrubado por um poder: barriga no chão, patas abertas e cabeça caída.
  caido: [
    {
      descer: 11,
      cabeca: 0.3,
      sino: -1.1,
      olhoAceso: false,
      patas: {
        trasDoFundo: { quadril: [15, 40], pe: [8, CHAO] },
        frenteDoFundo: { quadril: [36, 41], pe: [45, CHAO] },
        tras: { quadril: [9, 40], pe: [0, CHAO] },
        frente: { quadril: [31, 41], pe: [40, CHAO] },
      },
    },
  ],
  morrer: criarSequencia(20, (queda) => ({ queda })),
};
