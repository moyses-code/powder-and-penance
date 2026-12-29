/**
 * CARRASCO: enorme, de capuz costurado e avental ensanguentado, com um cutelo
 * cheio de dentes e uma corrente arrastada pelo tornozelo.
 *
 * O cutelo faz parte do corpo, porque ele nunca mira: só ergue e desce. Assim as
 * duas mãos acompanham o cabo em toda pose.
 *
 * O corpo tem 64 x 72, olha para a direita e pisa em y = 69. As poses de cada
 * animação ficam no fim do arquivo.
 */

import {
  cairComQuique,
  calcularDobra,
  calcularPasso,
  criarCiclo,
  criarSequencia,
  misturar,
} from '../escultor.js';

const CHAO = 69;
const ALTURA_DO_TORNOZELO = 4;
const ESCURO = '#120b0f';
const FOGO_DOS_OLHOS = '#ffb04a';

/** O canvas é bem maior que o corpo: o cutelo erguido passa muito da cabeça. */
export const CORPO_DO_CARRASCO = { largura: 64, altura: 72, margem: 50, margemDeCima: 48 };

/** Ângulos do cutelo, em radianos. 0 = para a frente; negativo = para cima. */
const NO_OMBRO = -2.62;
const ERGUIDO = -1.95;
const NO_CHAO = 0.62;

/** O que uma pose tem quando ninguém diz o contrário. */
const POSE_PADRAO = {
  fase: null, // momento do passo, de 0 a 1; null = parado
  inclinacao: 0, // positivo = curvado para a frente
  descer: 0, // quanto o tronco abaixa
  mao: [46, 36], // onde o cutelo é segurado
  cutelo: NO_OMBRO,
  duasMaos: false,
  pePlantado: 0, // quanto o pé da frente avança, para fazer força
  balanco: 0, // avental e corrente, de -1 a 1
  fincado: false, // esconde a ponta da lâmina abaixo do chão
};

export function desenharCarrasco(escultor, poseParcial) {
  if (poseParcial.queda !== undefined) {
    desenharMorte(escultor, poseParcial.queda);
    return;
  }
  const pose = { ...POSE_PADRAO, ...poseParcial };
  const dobra = { base: 54, quantidade: pose.inclinacao, descer: pose.descer };
  const cuteloAtras = pose.cutelo < -1.2;

  // No ombro e erguido, o cutelo passa por trás da cabeça.
  if (cuteloAtras) desenharCuteloNaMao(escultor, pose);
  if (pose.duasMaos) desenharBraco(escultor, pose, 'tras');
  desenharPernas(escultor, pose);
  escultor.inclinar(dobra, () => {
    if (!pose.duasMaos) desenharBracoSolto(escultor, pose.balanco);
    desenharTronco(escultor, pose.balanco);
    desenharCapuz(escultor);
  });
  if (!cuteloAtras) desenharCuteloNaMao(escultor, pose);
  desenharBraco(escultor, pose, 'frente');
  if (pose.fincado) desenharTerraSolta(escultor);
}

/* ==================== PARTES DO CORPO ==================== */

function desenharPernas(escultor, { fase, descer, pePlantado, balanco }) {
  let peDeTras = [41 + pePlantado, CHAO];
  let peDaFrente = [23, CHAO];
  if (fase !== null) {
    const passo = calcularPasso(fase, 8, 6);
    const outroPasso = calcularPasso(fase + 0.5, 8, 6);
    peDeTras = [39 + passo.x, CHAO + passo.y];
    peDaFrente = [25 + outroPasso.x, CHAO + outroPasso.y];
  }
  desenharCorrente(escultor, peDaFrente, balanco);
  desenharPerna(escultor, montarPernaEmPe([38, 52 + descer], peDeTras), -0.8);
  const perna = montarPernaEmPe([26, 52 + descer], peDaFrente);
  desenharPerna(escultor, perna, 0);
  desenharGrilhao(escultor, perna);
}

/** Uma perna são três pontos e o giro da bota. Em pé, o joelho se ajeita sozinho. */
function montarPernaEmPe(quadril, pe) {
  const tornozelo = [pe[0], pe[1] - ALTURA_DO_TORNOZELO];
  return { quadril, joelho: calcularDobra(quadril, tornozelo, 8.5), tornozelo, giroDaBota: 0 };
}

function desenharPerna(escultor, { quadril, joelho, tornozelo, giroDaBota }, claridade) {
  escultor.haste('couro', quadril, joelho, 12, claridade - 0.4);
  escultor.haste('couro', joelho, tornozelo, 9.5, claridade);
  // Tiras amarradas na canela
  for (const parte of [0.3, 0.7]) {
    const [x, y] = misturarPontos(joelho, tornozelo, parte);
    escultor.mover({ x, y, angulo: giroDaBota }, () => {
      escultor.linha('#1b1110', [-4, 0], [4, 1]);
    });
  }
  // Bota. O (0, 0) é o tornozelo e a ponta do pé fica à direita.
  escultor.mover({ x: tornozelo[0], y: tornozelo[1], angulo: giroDaBota }, () => {
    escultor.peca(
      'couro',
      [
        [-6, -1],
        [4, -1],
        [9, 3],
        [9, 4],
        [-6, 4],
      ],
      claridade - 0.2,
    );
  });
}

/** Argola de ferro no tornozelo, de onde sai a corrente. */
function desenharGrilhao(escultor, { tornozelo, giroDaBota }) {
  escultor.mover({ x: tornozelo[0], y: tornozelo[1], angulo: giroDaBota }, () => {
    escultor.haste('ferroVelho', [-5, -2], [4, -2], 3.4);
  });
}

/** Arrasta no chão, atrás dele, com o último elo quebrado. */
function desenharCorrente(escultor, [x, y], balanco) {
  const ELOS = 9;
  for (let i = 0; i < ELOS; i++) {
    const parte = i / (ELOS - 1);
    const queda = Math.min(1, parte * 3);
    const eloX = x - 5 - parte * 25;
    const eloY = misturar(y - 6, CHAO - 1, queda) - Math.sin(parte * 7 + balanco * 2) * 1.1;
    if (i % 2 === 0) {
      escultor.disco('ferroVelho', eloX, eloY, 1.9, 0.6);
      escultor.detalhe(ESCURO, eloX, eloY);
    } else escultor.haste('ferroVelho', [eloX - 2, eloY], [eloX + 2, eloY], 1.6, 0.2);
  }
}

function desenharTronco(escultor, balanco) {
  // Barriga e peito nus, largos
  escultor.peca('peleHumana', [
    [13, 27],
    [24, 20],
    [43, 20],
    [52, 27],
    [51, 42],
    [47, 55],
    [18, 55],
    [13, 43],
  ]);
  // Cicatriz costurada no ombro
  escultor.linha('#5a2c30', [15, 30], [22, 36]);
  for (const i of [0, 2, 4]) escultor.detalhe('#e0bfa2', 16 + i, 32 + i, 1, 2);

  // Avental de couro, com a barra em tiras
  escultor.peca('couroManchado', [
    [27, 26],
    [45, 26],
    [49, 40],
    [49 + balanco, 55],
    [45 + balanco * 2, 60],
    [42 + balanco, 55],
    [37 + balanco * 2, 62],
    [33 + balanco, 56],
    [28 + balanco * 2, 61],
    [23 + balanco, 55],
    [23, 41],
  ]);
  desenharSangue(escultor, balanco);

  // Alça que cruza o peito e o cinto com um gancho
  escultor.haste('couro', [16, 23], [30, 29], 3.4, 0.2);
  escultor.haste('couro', [16, 48], [50, 48], 5, 0.1);
  escultor.peca('ferroVelho', [
    [33, 45],
    [40, 45],
    [40, 51],
    [33, 51],
  ]);
  escultor.vazio(ESCURO, [
    [35, 47],
    [38, 47],
    [38, 49],
    [35, 49],
  ]);
  escultor.haste('ferroVelho', [21, 50], [21 - balanco, 56], 2, 0.4);
  escultor.haste('ferroVelho', [21 - balanco, 56], [24 - balanco, 57], 2, 0.4);
}

/** Sangue velho por baixo, sangue novo por cima, escorrendo até a barra. */
function desenharSangue(escultor, balanco) {
  escultor.vazio('#4a1218', [
    [32, 31],
    [41, 29],
    [46, 36],
    [44, 44],
    [37, 46],
    [31, 40],
  ]);
  escultor.vazio('#7d1a20', [
    [35, 32],
    [42, 32],
    [43, 39],
    [38, 42],
    [34, 37],
  ]);
  for (const [x, inicio, fim] of [
    [33, 38, 47],
    [36, 52, 57],
    [42, 52, 55],
    [45, 38, 46],
    [28, 53, 57],
  ]) {
    escultor.linha('#7d1a20', [x, inicio], [x + balanco * 0.6, fim]);
    escultor.detalhe('#b0353a', x + balanco * 0.6, fim);
  }
  escultor.detalhe('#7d1a20', 29, 34, 2, 2);
  escultor.detalhe('#7d1a20', 39, 28, 2, 1);
}

/** Capuz pontudo de retalhos, fechado por costuras grossas. */
function desenharCapuz(escultor) {
  escultor.peca('capuzVermelho', [
    [21, 26],
    [22, 11],
    [27, 3],
    [32, 5],
    [40, 5],
    [46, 13],
    [46, 23],
    [49, 29],
    [36, 32],
    [19, 30],
  ]);
  // Ponta caída para trás
  escultor.peca(
    'capuzVermelho',
    [
      [23, 11],
      [27, 3],
      [21, 1],
      [15, 7],
      [14, 13],
      [18, 11],
    ],
    -0.5,
  );
  // Retalho mais claro
  escultor.peca(
    'capuzVermelho',
    [
      [24, 14],
      [31, 12],
      [32, 20],
      [25, 22],
    ],
    0.8,
  );
  desenharPontos(escultor, [24, 14], [25, 22]);
  desenharPontos(escultor, [31, 12], [32, 20]);

  // Dois furos rasgados e a costura torta da boca
  for (const x of [35, 42]) {
    escultor.vazio(ESCURO, [
      [x - 1, 14],
      [x + 3, 13],
      [x + 4, 17],
      [x, 18],
    ]);
    escultor.detalhe(FOGO_DOS_OLHOS, x + 1, 15, 2, 1);
  }
  escultor.marcar('olhos', 40, 15);
  escultor.linha(ESCURO, [33, 24], [46, 22]);
  for (const x of [34, 37, 40, 43]) escultor.linha('#d8b58a', [x, 21], [x + 1, 26]);
}

/** Costura: pontinhos claros atravessados em uma linha. */
function desenharPontos(escultor, inicio, fim) {
  const PONTOS = 4;
  for (let i = 0; i < PONTOS; i++) {
    const parte = i / (PONTOS - 1);
    const x = misturar(inicio[0], fim[0], parte);
    const y = misturar(inicio[1], fim[1], parte);
    escultor.detalhe('#d8b58a', x - 1, y, 3, 1);
  }
}

function desenharBracoSolto(escultor, balanco) {
  escultor.haste('peleHumana', [17, 29], [11 - balanco, 41], 9.5, -0.6);
  escultor.haste('peleHumana', [11 - balanco, 41], [13 - balanco * 2, 52], 8, -0.4);
  escultor.haste('couro', [11 - balanco, 46], [13 - balanco * 2, 51], 8.5, -0.2);
  escultor.disco('peleHumana', 13 - balanco * 2, 55, 4.2, -0.4);
}

/** Braço que vai do ombro até o cabo. O de trás segura um pouco mais abaixo. */
function desenharBraco(escultor, { inclinacao, descer, mao, cutelo }, qual) {
  const ehDeTras = qual === 'tras';
  const ombro = [(ehDeTras ? 20 : 46) + inclinacao * 0.55, 30 + descer];
  const recuo = ehDeTras ? -9 : 0;
  const punho = [mao[0] + Math.cos(cutelo) * recuo, mao[1] + Math.sin(cutelo) * recuo];
  const cotovelo = calcularDobra(ombro, punho, 13, ehDeTras ? -1 : 1);
  const claridade = ehDeTras ? -0.7 : 0.3;
  escultor.haste('peleHumana', ombro, cotovelo, 10.5, claridade);
  escultor.haste('peleHumana', cotovelo, punho, 8, claridade);
  // Braçadeira de couro e o punho fechado
  const meio = [misturar(cotovelo[0], punho[0], 0.45), misturar(cotovelo[1], punho[1], 0.45)];
  escultor.haste('couro', meio, punho, 8.6, claridade);
  escultor.disco('peleHumana', punho[0], punho[1], 4.4, claridade + 0.2);
  escultor.disco('peleHumana', ombro[0], ombro[1], 5.6, claridade);
}

/* ==================== CUTELO ==================== */

function desenharCuteloNaMao(escultor, { mao, cutelo, fincado }) {
  escultor.mover({ x: mao[0], y: mao[1], angulo: cutelo }, () => {
    desenharCabo(escultor, -13, 13);
    desenharLamina(escultor);
  });
  if (fincado) escultor.enterrar(CHAO);
}

function desenharCabo(escultor, inicio, fim) {
  escultor.haste('madeira', [inicio, 0], [fim, 0], 4.4);
  for (let x = inicio + 3; x < fim - 2; x += 4) escultor.linha('#241710', [x, -2], [x + 1, 2]);
}

/** Aponta para a direita, com o fio para baixo. O (0, 0) é a mão. */
function desenharLamina(escultor) {
  escultor.peca('ferroVelho', [
    [11, -7],
    [46, -9],
    [50, -4],
    // Fio cheio de dentes tortos
    [48, 13],
    [44, 10],
    [42, 15],
    [38, 10],
    [35, 14],
    [32, 9],
    [28, 14],
    [25, 8],
    [21, 12],
    [18, 7],
    [13, 8],
  ]);
  // Dorso mais claro e o fio gasto
  escultor.haste('ferroVelho', [12, -5], [46, -7], 2.6, 1);
  for (const x of [15, 22, 29, 36, 43]) escultor.linha('#c9ced0', [x, 7], [x + 2, 10]);
  escultor.vazio(ESCURO, [
    [40, -4],
    [44, -5],
    [44, -1],
    [40, 0],
  ]);
  // Rachadura e sangue seco
  escultor.linha('#1d1a1e', [26, -7], [29, -2]);
  escultor.linha('#1d1a1e', [29, -2], [27, 3]);
  escultor.vazio('#6d171d', [
    [30, 5],
    [39, 3],
    [47, 5],
    [46, 11],
    [38, 9],
    [31, 9],
  ]);
  escultor.haste('ferroVelho', [12, -6], [12, 7], 3.6, 0.4);
}

/** Montinhos de terra dos dois lados da lâmina fincada. */
function desenharTerraSolta(escultor) {
  for (const [x, raio] of [
    [62, 3.4],
    [90, 3],
    [69, 2.4],
    [83, 2.4],
  ]) {
    escultor.disco('po', x, CHAO - 1, raio, 0.2);
  }
  escultor.enterrar(CHAO + 1);
}

/* ==================== MORTE ==================== */

/**
 * Cai de joelhos e finca o cutelo à frente para se apoiar. O cabo aguenta um
 * instante, quebra, e ele tomba de cara no chão, com as pernas esticadas atrás.
 */
function desenharMorte(escultor, { ajoelhar, apoiar, quebrar, tombar }) {
  const descida = 9 * ajoelhar;
  const tombo = cairComQuique(tombar);
  const apoio = [69, misturar(39, 29, apoiar)];

  // A lâmina fica em pé, fincada, e só tomba um pouco quando o cabo quebra.
  const base = { x: 70, y: 38, angulo: misturar(NO_CHAO, 1.45, apoiar) + 0.16 * tombo };
  escultor.mover(base, () => desenharLamina(escultor));
  escultor.mover(base, () => desenharCabo(escultor, quebrar > 0 ? 5 : -13, 13));
  escultor.enterrar(CHAO);

  // As pernas não giram com o corpo: os pés ficam no chão e só o quadril vai junto.
  const giroDoCorpo = { x: 8 * tombo, y: 5 * tombo, angulo: 1.42 * tombo, pivo: [36, 62] };
  desenharPernasNaMorte(escultor, { ajoelhar, tombo, descida, giroDoCorpo });

  escultor.mover(giroDoCorpo, () => {
    escultor.inclinar({ base: 54, quantidade: 7 * apoiar, descer: descida }, () => {
      desenharBracoSolto(escultor, -1);
      desenharTronco(escultor, 0);
      desenharCapuz(escultor);
    });
    const ombro = [46 + 4 * apoiar, 30 + descida];
    const punho = quebrar > 0 ? [69 - 11 * quebrar, misturar(apoio[1], 62, quebrar)] : apoio;
    const cotovelo = calcularDobra(ombro, punho, 11);
    escultor.haste('peleHumana', ombro, cotovelo, 10.5, 0.3);
    escultor.haste('peleHumana', cotovelo, punho, 8, 0.3);
    escultor.disco('peleHumana', punho[0], punho[1], 4.4, 0.5);
    escultor.disco('peleHumana', ombro[0], ombro[1], 5.6, 0.3);
    // O pedaço de cabo que ficou na mão
    if (quebrar > 0) escultor.haste('madeira', [punho[0] - 3, punho[1] - 7], punho, 4);
  });
  escultor.enterrar(CHAO + 1);
}

/**
 * Para onde cada perna vai na morte. O quadril não está aqui porque segue o corpo.
 * "ajoelhado": joelho no chão, canela para trás e bota apoiada na ponta.
 * "caido": a perna esticada no chão, atrás do corpo.
 */
const PERNAS_NA_MORTE = {
  deTras: {
    quadril: [38, 52],
    pe: [41, CHAO],
    claridade: -0.8,
    ajoelhado: { joelho: [54, 63], tornozelo: [6, 61], giroDaBota: 1.4 },
    caido: { joelho: [24, 64], tornozelo: [1, 61], giroDaBota: 1.5 },
  },
  daFrente: {
    quadril: [26, 52],
    pe: [23, CHAO],
    claridade: 0,
    ajoelhado: { joelho: [27, 64], tornozelo: [-1, 61], giroDaBota: 1.4 },
    caido: { joelho: [18, 65], tornozelo: [-7, 62], giroDaBota: 1.7 },
  },
};

function desenharPernasNaMorte(escultor, { ajoelhar, tombo, descida, giroDoCorpo }) {
  const montar = ({ quadril, pe, ajoelhado, caido }) => {
    const alturaDoQuadril = quadril[1] + descida;
    const emPe = montarPernaEmPe([quadril[0], alturaDoQuadril], pe);
    const noChao = misturarPernas(ajoelhado, caido, tombo);
    return {
      ...misturarPernas(emPe, noChao, ajoelhar),
      quadril: girarPonto([quadril[0], alturaDoQuadril], giroDoCorpo),
    };
  };
  const { deTras, daFrente } = PERNAS_NA_MORTE;
  const perna = montar(daFrente);
  const [x, y] = perna.tornozelo;
  desenharCorrente(escultor, [x, y + ALTURA_DO_TORNOZELO], 0);
  desenharPerna(escultor, montar(deTras), deTras.claridade);
  desenharPerna(escultor, perna, daFrente.claridade);
  desenharGrilhao(escultor, perna);
}

function misturarPernas(antes, depois, parte) {
  return {
    joelho: misturarPontos(antes.joelho, depois.joelho, parte),
    tornozelo: misturarPontos(antes.tornozelo, depois.tornozelo, parte),
    giroDaBota: misturar(antes.giroDaBota, depois.giroDaBota, parte),
  };
}

function misturarPontos(inicio, fim, parte) {
  return [misturar(inicio[0], fim[0], parte), misturar(inicio[1], fim[1], parte)];
}

/** Onde um ponto vai parar com o mesmo movimento de "escultor.mover". */
function girarPonto([pontoX, pontoY], { x, y, angulo, pivo }) {
  const distanciaX = pontoX - pivo[0];
  const distanciaY = pontoY - pivo[1];
  return [
    pivo[0] + distanciaX * Math.cos(angulo) - distanciaY * Math.sin(angulo) + x,
    pivo[1] + distanciaX * Math.sin(angulo) + distanciaY * Math.cos(angulo) + y,
  ];
}

/** Uma parte de um intervalo: 0 antes de "inicio", 1 depois de "fim". */
function trecho(parte, inicio, fim) {
  return Math.min(1, Math.max(0, (parte - inicio) / (fim - inicio)));
}

/* ==================== ANIMAÇÕES ==================== */

export const ANIMACOES_DO_CARRASCO = {
  parado: criarCiclo(6, (fase) => {
    const respiro = Math.sin(fase * Math.PI * 2);
    return {
      descer: respiro > 0 ? 1 : 0,
      balanco: respiro * 0.4,
      mao: [46, respiro > 0 ? 37 : 36],
    };
  }),
  andar: criarCiclo(10, (fase) => {
    // Cada pisada afunda o corpo de uma vez e levanta devagar.
    const desdeAPisada = (fase * 2) % 1;
    const peso = (1 - desdeAPisada) ** 2;
    return {
      fase,
      descer: 3 * peso,
      inclinacao: 3,
      balanco: Math.sin(fase * Math.PI * 4),
      mao: [48, 36 + 3 * peso],
      cutelo: NO_OMBRO + 0.08 * peso,
    };
  }),
  // Ergue com as duas mãos, treme com o peso e desce de uma vez no fim do aviso
  preparar: criarSequencia(16, (parte) => {
    const subida = trecho(parte, 0, 0.35);
    const descida = trecho(parte, 0.8, 1) ** 2;
    const tremor = subida === 1 && descida === 0 ? (Math.round(parte * 15) % 2 ? 1 : -1) : 0;
    return {
      duasMaos: true,
      cutelo: misturar(misturar(NO_OMBRO, ERGUIDO, subida), NO_CHAO, descida) + tremor * 0.045,
      mao: [
        misturar(misturar(46, 38, subida), 55, descida) + tremor,
        misturar(misturar(36, 11, subida), 46, descida),
      ],
      inclinacao: misturar(-5 * subida, 11, descida),
      descer: 4 * descida + (tremor > 0 ? 1 : 0),
      balanco: tremor * 0.5,
      pePlantado: 5 * subida,
    };
  }),
  // Preso: descansa, dá três puxões e a lâmina sai
  recuperar: criarSequencia(20, (parte) => {
    const saida = trecho(parte, 0.88, 1);
    const puxao = parte > 0.2 && saida === 0 ? Math.sin(trecho(parte, 0.2, 0.88) * Math.PI * 3) : 0;
    const forca = Math.abs(puxao);
    return {
      duasMaos: true,
      fincado: saida === 0,
      cutelo: misturar(NO_CHAO - forca * 0.05, NO_OMBRO, saida),
      mao: [misturar(55 - forca * 2, 46, saida), misturar(46 - forca, 36, saida)],
      inclinacao: misturar(misturar(11, -5, forca), 0, saida),
      descer: misturar(4 + forca * 2, 0, saida),
      balanco: puxao,
      pePlantado: misturar(7, 0, saida),
    };
  }),
  trancoParaTras: [{ inclinacao: -4, balanco: 1 }, { inclinacao: -2 }],
  trancoParaFrente: [{ inclinacao: 5, descer: 1, balanco: -1 }, { inclinacao: 3 }],
  morrer: criarSequencia(24, (parte) => ({
    queda: {
      ajoelhar: cairComQuique(trecho(parte, 0, 0.28)),
      apoiar: trecho(parte, 0.18, 0.42),
      quebrar: trecho(parte, 0.58, 0.72),
      tombar: trecho(parte, 0.62, 1),
    },
  })),
};
