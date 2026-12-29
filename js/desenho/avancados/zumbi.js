/**
 * ZUMBI: morto erguido pelo Coveiro, com pele podre e roupa em farrapos.
 *
 * Anda torto: arrasta uma perna, joga o corpo de um lado para o outro e deixa a
 * cabeça pender. Um braço fica caído e o outro se estica na direção do jogador.
 * Vai perdendo os braços conforme apanha e, ao morrer, perde a cabeça e tomba.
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
import { desenharMonteDePo } from './coveiro.js';

const CHAO = 51;
const ESCURO = '#141a12';
const BRILHO_DOS_OLHOS = '#dfffc0';
const OMBRO_ESTICADO = [27, 23];
const OMBRO_CAIDO = [19, 24];

/** O que uma pose tem quando ninguém diz o contrário. */
const POSE_PADRAO = {
  fase: null, // momento do passo, de 0 a 1; null = parado
  inclinacao: 0, // positivo = curvado para a frente
  descer: 0, // quanto o tronco abaixa
  cabeca: 0, // quanto a cabeça pende, em radianos; positivo = para a frente
  boca: 0, // quanto a boca abre além do normal
  maoEsticada: [45, 22],
  maoCaida: [17, 43],
  membrosPerdidos: 0, // 1 = sem o braço caído, 2 = sem os dois
};

export function desenharZumbi(escultor, poseParcial) {
  const pose = { ...POSE_PADRAO, ...poseParcial };
  if (pose.queda !== undefined) desenharMorte(escultor, pose);
  else if (pose.virandoPo !== undefined) desenharVirandoPo(escultor, pose);
  else if (pose.bracoSolto) desenharBracoSolto(escultor, pose.bracoSolto, pose.parte);
  else desenharDePe(escultor, pose);
}

function desenharDePe(escultor, pose) {
  desenharPernas(escultor, pose);
  escultor.inclinar({ base: 40, quantidade: pose.inclinacao, descer: pose.descer }, () => {
    if (pose.membrosPerdidos < 2) {
      desenharBracoEsticado(escultor, compensar(pose.maoEsticada, pose));
    }
    desenharTronco(escultor);
    escultor.mover({ angulo: pose.cabeca, pivo: [28, 21] }, () => {
      desenharCabeca(escultor, pose.boca, BRILHO_DOS_OLHOS);
    });
    if (pose.membrosPerdidos < 1) desenharBracoCaido(escultor, pose.maoCaida);
    else desenharToco(escultor, OMBRO_CAIDO);
  });
}

/** A mão esticada segue só metade do balanço do corpo: ela está mirando o jogador. */
function compensar([x, y], { inclinacao, descer }) {
  const parteDoTronco = Math.max(0, 40 - y) / 30;
  return [x - inclinacao * parteDoTronco * 0.5, y - descer * 0.5];
}

/* ==================== PARTES DO CORPO ==================== */

function desenharPernas(escultor, { fase, descer, inclinacao }) {
  let peBom = [31, CHAO];
  let peArrastado = [19, CHAO];
  if (fase !== null) {
    const passoBom = calcularPasso(fase, 6, 4);
    const passoRuim = calcularPasso(fase + 0.5, 4, 0); // não sai do chão
    peBom = [29 + passoBom.x, CHAO + passoBom.y];
    peArrastado = [16 + passoRuim.x, CHAO];
  }
  // O quadril acompanha um pouco o balanço do tronco.
  const quadrilBom = [27 + inclinacao * 0.15, 37 + descer];
  const quadrilRuim = [21 + inclinacao * 0.15, 37 + descer];
  desenharPernaBoa(escultor, quadrilBom, peBom);
  desenharPernaArrastada(escultor, quadrilRuim, peArrastado);
}

/** A do fundo: calça rasgada no joelho, com o osso da canela à mostra. */
function desenharPernaBoa(escultor, quadril, pe) {
  const tornozelo = [pe[0] - 1, pe[1] - 3];
  const joelho = calcularDobra(quadril, tornozelo, 6.4);
  escultor.haste('osso', joelho, tornozelo, 2.4, 0.2);
  escultor.haste('calcaVelha', quadril, joelho, 7, 0.2);
  escultor.peca('calcaVelha', [
    [joelho[0] - 3.5, joelho[1] - 2],
    [joelho[0] + 3.5, joelho[1] - 2],
    [joelho[0] + 3, joelho[1] + 3],
    [joelho[0] + 1, joelho[1] + 1],
    [joelho[0] - 1, joelho[1] + 4],
    [joelho[0] - 3, joelho[1] + 1],
  ]);
  desenharPe(escultor, pe, -0.3);
}

/** A da frente: dura, quase sem dobrar o joelho, com o pé virado e raspando no chão. */
function desenharPernaArrastada(escultor, quadril, pe) {
  const tornozelo = [pe[0], pe[1] - 3];
  const joelho = [
    misturar(quadril[0], tornozelo[0], 0.5) + 0.8,
    misturar(quadril[1], tornozelo[1], 0.5),
  ];
  escultor.haste('pelePodre', joelho, tornozelo, 4.6);
  escultor.haste('calcaVelha', quadril, joelho, 8, 0.4);
  escultor.peca(
    'calcaVelha',
    [
      [joelho[0] - 4, joelho[1] - 2],
      [joelho[0] + 4, joelho[1] - 2],
      [joelho[0] + 3.5, joelho[1] + 4],
      [joelho[0] + 1.5, joelho[1] + 2],
      [joelho[0], joelho[1] + 5],
      [joelho[0] - 3.5, joelho[1] + 3],
    ],
    0.4,
  );
  escultor.detalhe('#762b2f', tornozelo[0] - 1, tornozelo[1] - 2, 2, 1);
  desenharPe(escultor, pe, 0.2);
}

function desenharPe(escultor, [x, y], claridade) {
  escultor.peca(
    'pelePodre',
    [
      [x - 3, y - 4],
      [x + 1.5, y - 4],
      [x + 5, y - 1.5],
      [x + 5, y],
      [x - 3, y],
    ],
    claridade,
  );
  escultor.detalhe('#c3d894', x + 4, y - 2); // unha
}

/** Tronco torto, com a camisa aberta, a ferida na barriga e as costelas. */
function desenharTronco(escultor) {
  escultor.peca('pelePodre', [
    [14, 22],
    [27, 19],
    [32, 25],
    [31, 38],
    [17, 38],
  ]);

  escultor.peca('carne', [
    [23, 27],
    [30, 25],
    [31, 35],
    [25, 36],
  ]);
  for (const y of [27, 30, 33]) {
    escultor.haste('osso', [23.5, y + 0.8], [30.5, y - 0.2], 1.6, 0.3);
  }
  escultor.linha('#4d6343', [25, 23], [31, 24]); // clavícula

  escultor.peca('camisaVelha', [
    [13, 22],
    [22, 19],
    [24, 24],
    [22, 29],
    [24, 36],
    [21, 41],
    [18, 38],
    [14, 41],
    [13, 31],
  ]);
  escultor.peca(
    'camisaVelha',
    [
      [28, 34],
      [32, 31],
      [33, 40],
      [29, 38],
    ],
    -0.5,
  );
  // Gola, botões que sobraram e um rasgo
  escultor.linha('#989199', [21, 19], [23, 24]);
  escultor.detalhe('#c9bfa8', 21, 27);
  escultor.detalhe('#c9bfa8', 22, 33);
  escultor.vazio('#26232b', [
    [15, 31],
    [19, 30],
    [18, 33],
  ]);
}

/** Crânio exposto, um olho saltado, a orelha roída e a boca aberta. */
function desenharCabeca(escultor, boca, corDosOlhos) {
  // Mandíbula solta, com os dentes de baixo
  escultor.vazio('#2a1214', [
    [28, 15],
    [36, 15],
    [35, 21 + boca],
    [28, 21 + boca],
  ]);
  escultor.peca(
    'pelePodre',
    [
      [26, 19 + boca],
      [35, 19 + boca],
      [34, 22.5 + boca],
      [27, 22.5 + boca],
    ],
    -0.4,
  );
  escultor.detalhe('#e6dfc0', 31, 18 + boca, 1, 1);
  escultor.detalhe('#e6dfc0', 34, 18 + boca, 1, 1);

  escultor.peca('pelePodre', [
    [21, 8],
    [27, 3],
    [35, 5],
    [38, 11],
    [37, 15],
    [30, 16],
    [28, 22],
    [25, 22],
    [22, 17],
  ]);
  // Crânio à mostra, com uma rachadura, e o resto de cabelo
  escultor.peca(
    'osso',
    [
      [22, 8],
      [27, 3],
      [31, 4],
      [28, 8],
      [25, 10],
    ],
    0.3,
  );
  escultor.linha('#66553f', [25, 6], [28, 6]);
  escultor.peca('calcaVelha', [
    [19, 9],
    [22, 7],
    [23, 12],
    [21, 17],
    [19, 14],
  ]);
  escultor.detalhe('#4d6343', 24, 13, 2, 3); // orelha
  escultor.detalhe('#762b2f', 24, 14, 1, 1);

  // Órbitas fundas; o olho da frente é maior que o outro
  escultor.detalhe(ESCURO, 28, 9, 5, 5);
  escultor.detalhe(ESCURO, 34, 9, 3, 5);
  if (corDosOlhos) {
    escultor.detalhe(corDosOlhos, 29, 10, 3, 3);
    escultor.detalhe('#6d9a45', 30, 11, 1, 1);
    escultor.detalhe(corDosOlhos, 35, 11, 1, 2);
    escultor.marcar('olhos', 33, 12);
  }
  for (const x of [30, 32, 35]) escultor.detalhe('#e6dfc0', x, 16, 1, 2); // dentes de cima
  escultor.linha('#762b2f', [33, 6], [35, 8]); // corte na testa
}

/** O do fundo, que aponta para o jogador com os dedos abertos. */
function desenharBracoEsticado(escultor, mao) {
  const cotovelo = calcularDobra(OMBRO_ESTICADO, mao, 9.6, -1);
  escultor.haste('pelePodre', cotovelo, mao, 3.8, 0.3);
  escultor.haste('camisaVelha', OMBRO_ESTICADO, cotovelo, 6, 0.2);
  desenharMao(escultor, mao, Math.atan2(mao[1] - cotovelo[1], mao[0] - cotovelo[0]), 0.6);
}

/** O da frente, mole, balançando ao lado do corpo. */
function desenharBracoCaido(escultor, mao) {
  const cotovelo = calcularDobra(OMBRO_CAIDO, mao, 10, 1);
  escultor.haste('pelePodre', cotovelo, mao, 4, 0.4);
  escultor.haste('camisaVelha', OMBRO_CAIDO, cotovelo, 6.4, 0.6);
  escultor.disco('camisaVelha', OMBRO_CAIDO[0], OMBRO_CAIDO[1], 3.6, 0.6);
  escultor.detalhe('#762b2f', cotovelo[0], cotovelo[1] + 2, 2, 1);
  desenharMao(escultor, mao, Math.atan2(mao[1] - cotovelo[1], mao[0] - cotovelo[0]), 0.4);
}

/** Palma e três dedos, apontando para "angulo". */
function desenharMao(escultor, [x, y], angulo, claridade) {
  escultor.mover({ x, y, angulo }, () => {
    escultor.disco('pelePodre', 0, 0, 2.4, claridade);
    for (const [lado, alcance] of [
      [-2.6, 5],
      [0, 6],
      [2.6, 4.6],
    ]) {
      escultor.haste('pelePodre', [1, lado * 0.6], [alcance, lado], 1.5, claridade + 0.6);
    }
  });
}

/** O que sobra no ombro depois que o braço cai: manga rasgada, carne e osso. */
function desenharToco(escultor, [x, y]) {
  escultor.disco('camisaVelha', x, y, 3.6, 0.6);
  escultor.haste('carne', [x, y + 2], [x - 0.5, y + 5], 4, 0.3);
  escultor.haste('osso', [x - 0.5, y + 4], [x - 0.8, y + 7], 1.6, 0.6);
}

/* ==================== MEMBROS QUE SE SOLTAM ==================== */

/** Um braço que se solta do ombro, gira e cai no chão. "parte" vai de 0 a 1. */
function desenharBracoSolto(escultor, qual, parte) {
  const { ombro, mao, cai, angulo, desenhar } = BRACOS[qual];
  const meio = [misturar(ombro[0], mao[0], 0.5), misturar(ombro[1], mao[1], 0.5)];
  const queda = cairComQuique(parte);
  const movimento = {
    x: (cai[0] - meio[0]) * parte,
    y: (cai[1] - meio[1]) * queda,
    angulo: angulo * queda,
    pivo: meio,
  };
  escultor.mover(movimento, () => {
    desenhar(escultor, mao);
    // Ponta do osso, do lado que estava preso ao corpo
    escultor.disco('carne', ombro[0], ombro[1], 2.2);
    escultor.detalhe('#f1e7c4', ombro[0], ombro[1], 2, 2);
  });
}

/** "cai" é onde o meio do braço para; "angulo", quanto ele gira até deitar. */
const BRACOS = {
  caido: {
    ombro: OMBRO_CAIDO,
    mao: POSE_PADRAO.maoCaida,
    cai: [10, 48],
    angulo: 1.5,
    desenhar: desenharBracoCaido,
  },
  esticado: {
    ombro: OMBRO_ESTICADO,
    mao: POSE_PADRAO.maoEsticada,
    cai: [43, 49],
    angulo: 0.15,
    desenhar: desenharBracoEsticado,
  },
};

/* ==================== MORTES ==================== */

/**
 * Perde o que ainda tinha: braços, depois a cabeça. O corpo cambaleia sem ela e
 * tomba de frente. "queda" vai de 0 a 1.
 */
function desenharMorte(escultor, { queda, membrosPerdidos }) {
  /** Em que ponto do movimento está quem começa em "inicio" e termina em "fim". */
  const parteEntre = (inicio, fim) => Math.max(0, Math.min(1, (queda - inicio) / (fim - inicio)));

  if (membrosPerdidos < 2) desenharBracoSolto(escultor, 'esticado', parteEntre(0.08, 0.5));

  // Corpo: cambaleia, dobra os joelhos e tomba girando sobre os pés
  const tombo = parteEntre(0.48, 0.88) ** 2;
  const cambaleio = Math.sin(queda * 22) * 3 * (1 - tombo);
  const joelhos = parteEntre(0.35, 0.6) * 3;
  escultor.mover({ x: -10 * tombo, y: -6 * tombo, angulo: 1.5 * tombo, pivo: [24, CHAO] }, () => {
    desenharPernas(escultor, { fase: null, descer: joelhos, inclinacao: cambaleio });
    escultor.inclinar({ base: 40, quantidade: cambaleio, descer: joelhos }, () => {
      desenharPescoco(escultor);
      desenharTronco(escultor);
      desenharToco(escultor, OMBRO_CAIDO);
    });
  });

  if (membrosPerdidos < 1) desenharBracoSolto(escultor, 'caido', parteEntre(0, 0.42));

  // Cabeça: salta do pescoço, bate no chão e rola para trás
  const voo = parteEntre(0.2, 0.62);
  const salto = Math.sin(Math.min(1, voo * 1.8) * Math.PI) * 5;
  const rolagem = parteEntre(0.45, 0.8);
  escultor.mover(
    {
      x: -14 * voo - 6 * rolagem,
      y: 33 * cairComQuique(voo) - salto,
      angulo: -0.7 * voo + 0.2 * rolagem,
      pivo: [29, 12],
    },
    () => desenharCabeca(escultor, 1, queda < 0.6 ? BRILHO_DOS_OLHOS : null),
  );
}

function desenharPescoco(escultor) {
  escultor.haste('carne', [27, 21], [28, 17], 5);
  escultor.haste('osso', [27.5, 19], [28.2, 15], 2, 0.5);
}

/** Quando o Coveiro cai: o corpo perde a força e se desfaz em pó, de cima para baixo. */
function desenharVirandoPo(escultor, { virandoPo, membrosPerdidos }) {
  const fraqueza = Math.min(1, virandoPo * 2);
  desenharDePe(escultor, {
    ...POSE_PADRAO,
    membrosPerdidos,
    inclinacao: 4 * fraqueza,
    descer: 3 * fraqueza,
    cabeca: 0.5 * fraqueza,
    boca: 2,
    maoEsticada: [misturar(45, 38, fraqueza), misturar(22, 36, fraqueza)],
  });
  escultor.esfarelar(virandoPo, { topo: 3, chao: CHAO });
  desenharMonteDePo(escultor, { centro: 24, chao: CHAO, largura: 24, altura: 5, parte: virandoPo });
}

/* ==================== ANIMAÇÕES ==================== */

/**
 * Caminhada torta: ao pisar com a perna ruim o corpo despenca para trás e para
 * baixo; ao puxá-la, ele se joga para a frente. A cabeça sempre chega atrasada.
 */
function criarPoseAndando(fase, alturaDaMao) {
  const angulo = fase * Math.PI * 2;
  const pesoNaPernaRuim = Math.max(0, -Math.sin(angulo));
  return {
    fase,
    inclinacao: 2 + Math.sin(angulo) * 5,
    descer: pesoNaPernaRuim * 3,
    cabeca: Math.sin(angulo - 1.1) * 0.24,
    boca: pesoNaPernaRuim * 1.5,
    maoEsticada: [misturar(45, 42, Math.abs(alturaDaMao - 22) / 13), alturaDaMao],
    maoCaida: [17 - Math.sin(angulo - 0.7) * 5, 43],
  };
}

/** Altura da mão esticada conforme o lado em que o jogador está. */
const ALTURA_DA_MAO = { acima: 10, frente: 22, abaixo: 34 };

const ANIMACOES_INTEIRO = {
  parado: criarCiclo(6, (fase) => {
    const balanco = Math.sin(fase * Math.PI * 2);
    return { inclinacao: 1 + balanco * 2, cabeca: balanco * 0.12, descer: balanco > 0.3 ? 1 : 0 };
  }),
  andar: criarCiclo(8, (fase) => criarPoseAndando(fase, ALTURA_DA_MAO.frente)),
  andarParaCima: criarCiclo(8, (fase) => criarPoseAndando(fase, ALTURA_DA_MAO.acima)),
  andarParaBaixo: criarCiclo(8, (fase) => criarPoseAndando(fase, ALTURA_DA_MAO.abaixo)),
  // Agarra e morde: serve também para quem já perdeu os braços.
  golpear: [
    { inclinacao: -4, boca: 3, cabeca: -0.25, maoEsticada: [38, 13] },
    { inclinacao: 5, boca: 4, cabeca: 0, maoEsticada: [47, 20], maoCaida: [24, 41] },
    { inclinacao: 10, descer: 2, cabeca: 0.25, maoEsticada: [46, 29], maoCaida: [27, 40] },
    { inclinacao: 8, descer: 2, cabeca: 0.3, maoEsticada: [43, 31], maoCaida: [24, 42] },
    { inclinacao: 4, descer: 1, cabeca: 0.1, maoEsticada: [43, 26], maoCaida: [19, 43] },
  ],
  trancoParaTras: [
    { inclinacao: -8, cabeca: -0.4, boca: 2, maoEsticada: [40, 13], maoCaida: [22, 42] },
    { inclinacao: -4, cabeca: -0.2, boca: 1, maoEsticada: [43, 18], maoCaida: [19, 43] },
  ],
  trancoParaFrente: [
    { inclinacao: 9, cabeca: 0.4, descer: 2, boca: 2, maoEsticada: [43, 31], maoCaida: [13, 41] },
    { inclinacao: 5, cabeca: 0.2, descer: 1, boca: 1, maoEsticada: [44, 27], maoCaida: [15, 43] },
  ],
  morrer: criarSequencia(16, (queda) => ({ queda })),
  virarPo: criarSequencia(12, (virandoPo) => ({ virandoPo })),
};

/** Repete todas as animações para quem já perdeu membros: "andar" vira "andarSem1". */
function criarVersaoSemMembros(membrosPerdidos) {
  return Object.fromEntries(
    Object.entries(ANIMACOES_INTEIRO).map(([nome, poses]) => [
      `${nome}Sem${membrosPerdidos}`,
      poses.map((pose) => ({ ...pose, membrosPerdidos })),
    ]),
  );
}

export const ANIMACOES_DO_ZUMBI = {
  ...ANIMACOES_INTEIRO,
  ...criarVersaoSemMembros(1),
  ...criarVersaoSemMembros(2),
  sairDaTerra: criarSequencia(4, (parte) => ({
    boca: 2,
    cabeca: -0.3 * (1 - parte),
    maoEsticada: [misturar(33, 45, parte), misturar(5, 22, parte)],
  })),
  perderBraco1: criarSequencia(8, (parte) => ({ bracoSolto: 'caido', parte })),
  perderBraco2: criarSequencia(8, (parte) => ({ bracoSolto: 'esticado', parte })),
};
