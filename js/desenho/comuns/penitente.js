/**
 * PENITENTE: morto curvado, em farrapos, com correntes e um facão quebrado.
 *
 * Manca de uma perna e arrasta o facão. Perto do jogador ele ergue a lâmina, e
 * ao encostar, golpeia. Quando morre, vira um monte de ossos.
 *
 * O desenho olha para a direita, com os pés em y = 51. Uma "pose" diz onde cada
 * parte está; as poses de cada animação ficam no fim do arquivo.
 */

import {
  cairComQuique,
  calcularDobra,
  calcularPasso,
  criarCiclo,
  criarSequencia,
  misturar,
} from '../escultor.js';

const CHAO = 51;
const ESCURO = '#140f14';
const FOGO_DOS_OLHOS = '#ffb45e';

/** O que uma pose tem quando ninguém diz o contrário. */
const POSE_PADRAO = {
  fase: null, // momento do passo, de 0 a 1; null = parado
  inclinacao: 0, // positivo = curvado para a frente
  descer: 0, // quanto o tronco abaixa
  balanco: 0, // barra do manto, de -1 a 1
  mandibula: 0, // quanto a boca abre
  mao: [15, 37],
  anguloDoFacao: 2.5, // para trás e para baixo: a ponta raspa no chão
};

export function desenharPenitente(escultor, poseParcial) {
  if (poseParcial.queda !== undefined) {
    desenharMorte(escultor, poseParcial.queda);
    return;
  }
  const pose = { ...POSE_PADRAO, ...poseParcial };

  desenharPernas(escultor, pose);
  escultor.inclinar({ base: 42, quantidade: pose.inclinacao, descer: pose.descer }, () => {
    desenharManto(escultor, pose.balanco);
    desenharCostelas(escultor);
    desenharCorrente(escultor, [14, 23], [33, 36], 8);
    desenharCapuz(escultor);
    desenharCaveira(escultor, pose.mandibula, FOGO_DOS_OLHOS);
  });
  desenharBracoComFacao(escultor, pose);
}

/* ==================== PARTES DO CORPO ==================== */

function desenharPernas(escultor, { fase, descer }) {
  const TAMANHO_DO_OSSO = 7;
  const quadrilDeTras = [27, 38 + descer];
  const quadrilDaFrente = [21, 38 + descer];
  let peDeTras = [28, CHAO];
  let peDaFrente = [18, CHAO];

  if (fase !== null) {
    const passoBom = calcularPasso(fase, 5, 4);
    // A perna ruim dá um passo curto e não sai do chão: é ela que faz mancar.
    const passoRuim = calcularPasso(fase + 0.5, 3, 0);
    peDeTras = [27 + passoBom.x, CHAO + passoBom.y];
    peDaFrente = [17 + passoRuim.x, CHAO];
  }

  desenharPerna(escultor, quadrilDeTras, peDeTras, TAMANHO_DO_OSSO, -0.8);
  desenharPerna(escultor, quadrilDaFrente, peDaFrente, TAMANHO_DO_OSSO, 0);
  // Grilhão no tornozelo da perna ruim, com um resto de corrente
  escultor.haste('ferroVelho', [peDaFrente[0] - 3, 47], [peDaFrente[0] + 2, 47], 3);
  desenharCorrente(escultor, [peDaFrente[0] - 3, 49], [peDaFrente[0] - 9, 50], 3);
}

function desenharPerna(escultor, quadril, pe, tamanhoDoOsso, claridade) {
  const tornozelo = [pe[0] - 1, pe[1] - 2];
  const joelho = calcularDobra(quadril, tornozelo, tamanhoDoOsso);
  escultor.haste('osso', quadril, joelho, 3, claridade);
  escultor.haste('osso', joelho, tornozelo, 2.6, claridade);
  escultor.disco('osso', joelho[0], joelho[1], 1.9, claridade + 0.4);
  escultor.peca(
    'osso',
    [
      [pe[0] - 3, pe[1] - 3],
      [pe[0] + 1, pe[1] - 3],
      [pe[0] + 4, pe[1]],
      [pe[0] - 3, pe[1]],
    ],
    claridade,
  );
}

/** Três camadas de pano rasgado: quanto mais à frente, mais claro. */
function desenharManto(escultor, balanco) {
  escultor.peca('trapoEscuro', [
    [13, 21],
    [24, 14],
    [33, 20],
    [35, 33],
    [33 + balanco, 46],
    [30, 41],
    [27 + balanco, 47],
    [23, 41],
    [19 + balanco * 2, 48],
    [15, 42],
    [8 + balanco * 2, 46],
    [9, 30],
  ]);
  escultor.peca('trapo', [
    [12, 22],
    [19, 16],
    [21, 28],
    [19 + balanco, 44],
    [16, 37],
    [12 + balanco * 2, 43],
    [10, 32],
  ]);
  escultor.peca(
    'trapo',
    [
      [18, 17],
      [26, 17],
      [27, 25],
      [25, 35],
      [23 + balanco, 42],
      [20, 34],
    ],
    0.3,
  );
  // Rasgo e remendo
  escultor.vazio(ESCURO, [
    [13, 31],
    [15, 30],
    [15, 36],
  ]);
  escultor.peca(
    'trapo',
    [
      [20, 26],
      [24, 26],
      [24, 30],
      [20, 30],
    ],
    0.8,
  );
  escultor.detalhe('#c4a57c', 20, 27);
  escultor.detalhe('#c4a57c', 23, 29);
}

function desenharCostelas(escultor) {
  escultor.vazio(ESCURO, [
    [26, 22],
    [33, 21],
    [34, 34],
    [27, 37],
  ]);
  for (const y of [24, 27, 30, 33]) {
    escultor.haste('osso', [26, y + 1], [34 - (y - 24) / 5, y - 0.5], 1.9);
  }
  escultor.haste('osso', [32, 22], [32, 33], 1.6, 0.4); // esterno
}

function desenharCorrente(escultor, inicio, fim, elos) {
  for (let i = 0; i <= elos; i++) {
    const x = misturar(inicio[0], fim[0], i / elos);
    const barriga = Math.sin((i / elos) * Math.PI) * 1.5; // o peso faz a corrente pender
    const y = misturar(inicio[1], fim[1], i / elos) + barriga;
    const ehEloDeFrente = i % 2 === 0;
    if (ehEloDeFrente) {
      escultor.detalhe('#c3c4c0', x, y, 2, 1);
      escultor.detalhe('#6d6f76', x, y + 1, 2, 1);
    } else {
      escultor.detalhe('#8d8f94', x, y, 1, 2);
    }
  }
}

function desenharCapuz(escultor) {
  escultor.peca('trapo', [
    [17, 22],
    [17, 13],
    [21, 6],
    [28, 3],
    [35, 6],
    [38, 12],
    [33, 11],
    [30, 16],
    [31, 23],
    [24, 26],
  ]);
  escultor.peca(
    'trapo',
    [
      [20, 12],
      [23, 7],
      [30, 4],
      [34, 7],
      [27, 9],
      [24, 17],
      [21, 20],
    ],
    0.8,
  );
  escultor.vazio(ESCURO, [
    [27, 11],
    [33, 7],
    [38, 11],
    [38, 18],
    [34, 24],
    [28, 21],
  ]);
}

/** "corDosOlhos" nula apaga o fogo: é o que acontece quando ele morre. */
function desenharCaveira(escultor, mandibula, corDosOlhos) {
  // Mandíbula solta, com os dentes de baixo
  escultor.peca(
    'osso',
    [
      [30, 18 + mandibula],
      [37, 18 + mandibula],
      [36, 22 + mandibula],
      [31, 22 + mandibula],
    ],
    -0.3,
  );
  escultor.peca(
    'osso',
    [
      [28, 11],
      [31, 8],
      [36, 8],
      [39, 12],
      [38, 18],
      [31, 19],
      [28, 16],
    ],
    0.3,
  );
  escultor.vazio(ESCURO, [
    [29, 12],
    [33, 12],
    [33, 16],
    [30, 16],
  ]);
  escultor.vazio(ESCURO, [
    [35, 12],
    [38, 12],
    [38, 16],
    [35, 16],
  ]);
  escultor.detalhe(ESCURO, 34, 16, 1, 1); // nariz
  for (const x of [32, 34, 36]) escultor.detalhe('#5b4a3a', x, 18, 1, 2 + mandibula); // dentes
  escultor.linha('#8a7752', [33, 9], [35, 11]); // rachadura na testa

  if (!corDosOlhos) return;
  escultor.detalhe(corDosOlhos, 31, 13, 2, 2);
  escultor.detalhe(corDosOlhos, 36, 13, 1, 2);
  escultor.marcar('olhos', 34, 14);
}

function desenharBracoComFacao(escultor, { inclinacao, descer, mao, anguloDoFacao }) {
  // O ombro acompanha a inclinação do tronco; a mão é a pose que manda.
  const ombro = [20 + inclinacao * 0.6, 23 + descer];
  const cotovelo = calcularDobra(ombro, mao, 9, -1);

  desenharFacao(escultor, mao, anguloDoFacao);
  escultor.haste('osso', cotovelo, mao, 2.8);
  escultor.haste('trapo', ombro, cotovelo, 6.5, 0.4);
  escultor.disco('trapo', ombro[0], ombro[1], 4, 0.4);
  escultor.disco('osso', mao[0], mao[1], 2.2, 0.4);
}

function desenharFacao(escultor, [x, y], angulo) {
  escultor.mover({ x, y, angulo }, () => {
    escultor.haste('couro', [-3, 0], [4, 0], 2.6);
    // Lâmina estreita no cabo, larga na ponta e partida na diagonal
    escultor.peca('ferroVelho', [
      [5, -1.5],
      [14, -2],
      [24, -3],
      [20, 0],
      [21, 1.5],
      [18, 3.5],
      [12, 3],
      [5, 1.5],
    ]);
    escultor.linha('#eef0e6', [8, 2], [17, 3]); // fio da lâmina
    escultor.haste('ferroVelho', [4.5, -3], [4.5, 3], 1.8, -0.8);
    escultor.linha('#7d2329', [15, 1], [18, 1]); // sangue seco
  });
}

/* ==================== MORTE ==================== */

/** Desmonta: cada osso cai no seu tempo e o manto murcha por cima. "queda" vai de 0 a 1. */
function desenharMorte(escultor, queda) {
  /** Quanto uma peça que começou atrasada já caiu. */
  const cair = (atraso) => cairComQuique((queda - atraso) / (1 - atraso));

  // Facão: cai para trás e fica deitado
  const facao = cair(0);
  desenharFacao(
    escultor,
    [misturar(15, 12, facao), misturar(37, 49, facao)],
    misturar(2.5, 3.1, facao),
  );

  // Pernas: os fêmures tombam para os lados
  for (const { de, para, angulo } of [
    { de: [27, 44], para: [35, 49], angulo: 1.35 },
    { de: [20, 44], para: [15, 49], angulo: -1.4 },
  ]) {
    const parte = cair(0.08);
    escultor.mover(
      {
        x: misturar(de[0], para[0], parte),
        y: misturar(de[1], para[1], parte),
        angulo: angulo * parte,
      },
      () => {
        escultor.haste('osso', [0, -5], [0, 5], 2.8);
        escultor.disco('osso', 0, -5, 2, 0.3);
        escultor.disco('osso', 0, 5, 2);
      },
    );
  }

  // Manto e capuz: murcham até virar um monte de pano no chão
  const murcha = Math.min(1, queda * 1.5) ** 2;
  escultor.achatar({ chao: CHAO, centro: 20, parte: murcha }, () => {
    desenharManto(escultor, 0);
    desenharCapuz(escultor);
  });

  // Costelas: descem quase inteiras e ficam por cima do pano
  const costelas = cair(0.12);
  escultor.mover(
    { x: -8 * costelas, y: 15 * costelas, angulo: -1.2 * costelas, pivo: [30, 30] },
    () => desenharCostelas(escultor),
  );
  desenharCorrente(
    escultor,
    [misturar(14, 8, murcha), misturar(23, 47, murcha)],
    [misturar(30, 22, murcha), misturar(36, 49, murcha)],
    6,
  );

  // Caveira: a última a cair. Rola para a frente e o fogo dos olhos se apaga.
  const caveira = cair(0.2);
  const rolagem = Math.max(0, queda - 0.45) * 8;
  const olhos = queda < 0.4 ? FOGO_DOS_OLHOS : null;
  escultor.mover(
    { x: rolagem, y: 30 * caveira, angulo: caveira * 0.5 + rolagem * 0.12, pivo: [33, 15] },
    () => desenharCaveira(escultor, 0, olhos),
  );
}

/* ==================== ANIMAÇÕES ==================== */

/** Corpo durante a caminhada: afunda quando o peso cai na perna ruim. */
function criarPoseAndando(fase) {
  const pesoNaPernaRuim = Math.max(0, Math.sin((fase + 0.5) * Math.PI * 2));
  return {
    fase,
    descer: pesoNaPernaRuim * 2,
    inclinacao: 1 + pesoNaPernaRuim * 3,
    balanco: Math.sin(fase * Math.PI * 2),
    mao: [15 - pesoNaPernaRuim, 37 + pesoNaPernaRuim],
  };
}

/** Ergue o facão enquanto anda. "parte" vai de 0 (arrastando) a 1 (acima da cabeça). */
function criarPoseAmeacando(fase, parte) {
  return {
    ...criarPoseAndando(fase),
    inclinacao: misturar(2, -4, parte),
    mandibula: parte * 2,
    mao: [misturar(13, 19, parte), misturar(33, 5, parte)],
    anguloDoFacao: misturar(2.9, 3.95, parte),
  };
}

export const ANIMACOES_DO_PENITENTE = {
  parado: criarCiclo(6, (fase) => {
    const respiro = Math.sin(fase * Math.PI * 2);
    return { descer: respiro > 0.3 ? 1 : 0, inclinacao: respiro, balanco: respiro * 0.5 };
  }),
  andar: criarCiclo(8, criarPoseAndando),
  ameacar1: criarCiclo(8, (fase) => criarPoseAmeacando(fase, 0.35)),
  ameacar2: criarCiclo(8, (fase) => criarPoseAmeacando(fase, 0.7)),
  ameacar3: criarCiclo(8, (fase) => criarPoseAmeacando(fase, 1)),
  golpear: [
    { inclinacao: -5, mandibula: 2, mao: [19, 4], anguloDoFacao: 4.1 },
    { inclinacao: 4, mandibula: 3, mao: [37, 13], anguloDoFacao: -0.7 },
    { inclinacao: 9, descer: 1, mandibula: 3, mao: [41, 30], anguloDoFacao: 0.6 },
    { inclinacao: 8, descer: 2, mandibula: 1, mao: [37, 33], anguloDoFacao: 0.8 },
    { inclinacao: 4, descer: 1, mao: [30, 34], anguloDoFacao: 0.85 },
  ],
  trancoParaTras: [
    { inclinacao: -8, mandibula: 2, mao: [22, 33], anguloDoFacao: 2.1 },
    { inclinacao: -4, mandibula: 1, mao: [18, 36], anguloDoFacao: 2.3 },
  ],
  trancoParaFrente: [
    { inclinacao: 9, descer: 2, mandibula: 2, mao: [14, 34], anguloDoFacao: 2.9 },
    { inclinacao: 5, descer: 1, mandibula: 1, mao: [14, 36], anguloDoFacao: 2.7 },
  ],
  morrer: criarSequencia(12, (queda) => ({ queda })),
};
