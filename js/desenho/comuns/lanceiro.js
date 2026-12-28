/**
 * LANCEIRO: cavaleiro caído, com elmo de chifres, capa rasgada e escudo.
 *
 * Antes de investir, joga o peso para trás; na investida, a capa voa. Quando
 * morre, cai de joelhos e a armadura se desmonta: não havia ninguém dentro.
 *
 * O desenho olha para a direita, com os pés em y = 51. As poses de cada
 * animação ficam no fim do arquivo.
 */

import {
  cairComQuique,
  calcularDobra,
  calcularPasso,
  criarCiclo,
  criarSequencia,
  misturar,
  misturarFormas,
} from '../escultor.js';

const CHAO = 51;
const ESCURO = '#0f0d13';
const FOGO_DOS_OLHOS = '#ff7a4a';

const POSE_PADRAO = {
  fase: null, // momento do passo, de 0 a 1; null = parado
  passada: 4, // comprimento do passo
  afastarPes: 0, // base mais aberta, para firmar o corpo
  inclinacao: 0,
  descer: 0,
  capaAoVento: 0, // 0 = caída, 1 = esticada para trás
  ondaDaCapa: 0, // de 0 a 1, momento da ondulação
  mao: [25, 34], // onde a lança é segurada
};

export function desenharLanceiro(escultor, poseParcial) {
  if (poseParcial.queda !== undefined) {
    desenharMorte(escultor, poseParcial.queda);
    return;
  }
  const pose = { ...POSE_PADRAO, ...poseParcial };
  const dobra = { base: 42, quantidade: pose.inclinacao, descer: pose.descer };

  escultor.inclinar(dobra, () => desenharCapa(escultor, pose.capaAoVento, pose.ondaDaCapa));
  desenharPernas(escultor, pose);
  escultor.inclinar(dobra, () => {
    desenharTronco(escultor, Math.sin(pose.ondaDaCapa * Math.PI * 2));
    desenharElmo(escultor, FOGO_DOS_OLHOS);
    desenharEscudo(escultor);
  });
  desenharBraco(escultor, pose);
}

/* ==================== PARTES DO CORPO ==================== */

const CAPA_CAIDA = [
  [17, 20],
  [27, 20],
  [25, 38],
  [20, 48],
  [16, 42],
  [11, 50],
  [8, 43],
  [3, 46],
  [7, 30],
];
const CAPA_ESTICADA = [
  [17, 19],
  [26, 21],
  [22, 33],
  [8, 38],
  [5, 33],
  [-5, 37],
  [-5, 30],
  [-13, 28],
  [2, 20],
];

function desenharCapa(escultor, aoVento, onda) {
  const forma = misturarFormas(CAPA_CAIDA, CAPA_ESTICADA, aoVento).map(([x, y], indice) => {
    // Os dois primeiros pontos são os ombros, que não ondulam.
    if (indice < 2) return [x, y];
    const vaivem = Math.sin(onda * Math.PI * 2 + indice * 0.9) * (1 + aoVento * 1.5);
    return [x + vaivem * (1 - aoVento), y + vaivem * aoVento];
  });
  escultor.peca('panoVermelho', forma, -0.7);

  // Dobras: linhas escuras que saem do ombro e seguem até a barra
  for (const indice of [4, 6]) {
    const [barraX, barraY] = forma[indice];
    escultor.linha(
      '#260b15',
      [misturar(19, barraX, 0.25), misturar(22, barraY, 0.25)],
      [misturar(19, barraX, 0.9), misturar(22, barraY, 0.9)],
    );
  }
}

function desenharPernas(escultor, { fase, passada, afastarPes, descer }) {
  let peDeTras = [31 + afastarPes, CHAO];
  let peDaFrente = [20 - afastarPes, CHAO];
  if (fase !== null) {
    const passoDeTras = calcularPasso(fase, passada, 3);
    const passoDaFrente = calcularPasso(fase + 0.5, passada, 3);
    peDeTras = [28 + passoDeTras.x, CHAO + passoDeTras.y];
    peDaFrente = [23 + passoDaFrente.x, CHAO + passoDaFrente.y];
  }
  desenharPerna(escultor, [29, 37 + descer], peDeTras, -0.7);
  desenharPerna(escultor, [22, 37 + descer], peDaFrente, 0.1);
}

function desenharPerna(escultor, quadril, [peX, peY], claridade) {
  const TAMANHO_DO_OSSO = 7.5;
  const tornozelo = [peX - 1, peY - 3];
  const joelho = calcularDobra(quadril, tornozelo, TAMANHO_DO_OSSO);
  escultor.haste('malha', quadril, joelho, 6, claridade);
  escultor.haste('aco', joelho, tornozelo, 5, claridade);
  escultor.disco('aco', joelho[0], joelho[1], 3, claridade + 0.6);
  escultor.peca(
    'aco',
    [
      [peX - 4, peY - 4],
      [peX + 1, peY - 4],
      [peX + 6, peY],
      [peX - 4, peY],
    ],
    claridade,
  );
}

function desenharTronco(escultor, balanco) {
  escultor.disco('aco', 34, 24, 4.4, -0.4); // ombreira do outro lado
  desenharSaia(escultor, balanco);
  desenharPeitoral(escultor);
}

function desenharPeitoral(escultor) {
  escultor.peca('aco', [
    [16, 21],
    [21, 18],
    [31, 18],
    [36, 22],
    [35, 29],
    [32, 34],
    [18, 34],
    [15, 27],
  ]);
  // Quina central do peitoral, que pega mais luz
  escultor.peca(
    'aco',
    [
      [27, 19],
      [31, 19],
      [34, 27],
      [29, 33],
    ],
    0.8,
  );
  escultor.linha('#1e242e', [20, 30], [24, 26]); // corte de espada
  escultor.haste('couro', [17, 33], [34, 33], 3);
  escultor.peca(
    'ouro',
    [
      [26, 31],
      [30, 31],
      [30, 35],
      [26, 35],
    ],
    0.4,
  );
}

/** Cota de malha com um tecido vermelho rasgado por cima. */
function desenharSaia(escultor, balanco) {
  escultor.peca('malha', [
    [17, 33],
    [34, 33],
    [36, 42],
    [16, 42],
  ]);
  escultor.peca('panoVermelho', [
    [22, 34],
    [33, 34],
    [34 + balanco, 46],
    [31, 43],
    [28 + balanco, 48],
    [25, 43],
    [22 + balanco, 45],
  ]);
  escultor.haste('ouro', [28, 35], [28 + balanco * 0.5, 42], 1.8);
}

/** "corDosOlhos" nula apaga o fogo: é o que acontece quando ele morre. */
function desenharElmo(escultor, corDosOlhos) {
  escultor.peca('malha', [
    [19, 17],
    [33, 17],
    [35, 24],
    [27, 26],
    [18, 24],
  ]);
  desenharChifre(escultor, [
    [20, 10],
    [13, 9],
    [9, 1],
  ]);
  desenharChifre(escultor, [
    [32, 9],
    [38, 7],
    [42, -1],
  ]);
  escultor.peca('aco', [
    [18, 10],
    [21, 5],
    [26, 2],
    [31, 4],
    [35, 10],
    [35, 18],
    [29, 24],
    [20, 21],
  ]);
  escultor.peca(
    'aco',
    [
      [27, 3],
      [31, 4],
      [33, 12],
      [31, 22],
      [28, 23],
    ],
    0.8,
  );
  escultor.haste('ouro', [18, 10.5], [35, 10.5], 1.9);
  escultor.vazio(ESCURO, [
    [24, 12],
    [35, 12],
    [35, 16],
    [25, 16],
  ]);
  for (const x of [26, 29, 32]) escultor.detalhe(ESCURO, x, 18, 1, 3); // respiros
  escultor.linha('#3a4552', [21, 6], [23, 9]); // amassado

  if (!corDosOlhos) return;
  escultor.detalhe(corDosOlhos, 27, 13, 2, 2);
  escultor.detalhe(corDosOlhos, 32, 13, 2, 2);
  escultor.detalhe('#ffd9a0', 28, 13);
  escultor.detalhe('#ffd9a0', 33, 13);
  escultor.marcar('olhos', 30, 14);
}

/** Dois gomos que afinam até a ponta. */
function desenharChifre(escultor, [raiz, meio, ponta]) {
  escultor.haste('osso', raiz, meio, 4.6, -0.2);
  const lado = ponta[0] > meio[0] ? 1 : -1;
  escultor.peca(
    'osso',
    [
      [meio[0] - 2.4 * lado, meio[1] + 1],
      [meio[0] + 2.4 * lado, meio[1] + 2],
      [ponta[0] + lado * 0.5, ponta[1]],
      [ponta[0] - lado, ponta[1]],
    ],
    0.3,
  );
}

function desenharEscudo(escultor) {
  escultor.peca('aco', [
    [5, 21],
    [13, 19],
    [21, 21],
    [21, 33],
    [13, 45],
    [5, 34],
  ]);
  escultor.peca(
    'panoVermelho',
    [
      [7, 23],
      [13, 21.5],
      [19, 23],
      [19, 32],
      [13, 41],
      [7, 33],
    ],
    0.3,
  );
  escultor.haste('ouro', [13, 22], [13, 41], 2.2);
  escultor.haste('ouro', [7, 28], [19, 28], 2.2);
  // Rebites, um corte fundo e a lasca que falta na borda
  for (const [x, y] of [
    [6, 22],
    [19, 22],
    [6, 33],
    [19, 33],
  ])
    escultor.detalhe('#d6e4e8', x, y);
  escultor.linha('#260b15', [14, 24], [18, 31]);
}

function desenharBraco(escultor, { inclinacao, descer, mao }) {
  // O ombro acompanha a inclinação do tronco; a mão é a pose que manda.
  const ombro = [24 + inclinacao * 0.6, 23 + descer];
  const cotovelo = calcularDobra(ombro, mao, 7.5, -1);
  escultor.haste('malha', ombro, cotovelo, 5);
  escultor.haste('aco', cotovelo, mao, 4.6);
  escultor.disco('aco', ombro[0], ombro[1], 4.6, 0.5);
  escultor.disco('aco', mao[0], mao[1], 2.8, 0.4);
}

/* ==================== MORTE ==================== */

/** Primeiro os joelhos cedem; depois cada parte da armadura vazia cai sozinha. */
function desenharMorte(escultor, queda) {
  const FIM_DOS_JOELHOS = 0.35;
  const joelhos = Math.min(1, queda / FIM_DOS_JOELHOS) ** 2;
  /** Quanto uma peça que começou atrasada já caiu. */
  const cair = (atraso) => cairComQuique((queda - atraso) / (1 - atraso));
  const tronco = cair(0.3);
  const elmo = cair(0.36);

  // A capa se espalha no chão, atrás de tudo
  const CAPA_NO_CHAO = [
    [12, 43],
    [26, 43],
    [34, 50],
    [26, 52],
    [18, 50],
    [10, 53],
    [4, 50],
    [-3, 52],
    [1, 46],
  ];
  const capaDeJoelhos = CAPA_CAIDA.map(([x, y]) => [x, Math.min(CHAO + 1, y + joelhos * 9)]);
  escultor.peca('panoVermelho', misturarFormas(capaDeJoelhos, CAPA_NO_CHAO, tronco), -0.5);

  // Pernas dobradas, que somem embaixo da armadura
  const quadril = misturar(37, 46, joelhos);
  desenharPerna(escultor, [29, quadril], [misturar(31, 24, joelhos), CHAO], -0.7);
  desenharPerna(escultor, [22, quadril], [misturar(20, 14, joelhos), CHAO], 0);

  // Lança: escapa da mão e fica deitada no chão
  const lanca = cair(0.1);
  escultor.mover(
    { x: misturar(25, 26, lanca), y: misturar(36, 50, lanca), angulo: misturar(-0.5, 0.03, lanca) },
    () => {
      escultor.haste('madeira', [-20, 0], [26, 0], 2.4);
      escultor.peca(
        'aco',
        [
          [26, 0],
          [28, -3],
          [36, 0],
          [28, 3],
        ],
        0.8,
      );
    },
  );

  // Escudo: tomba para trás
  const escudo = cair(0.22);
  escultor.mover(
    {
      x: -5 * escudo,
      y: misturar(9 * joelhos, 13, escudo),
      angulo: -1.25 * escudo,
      pivo: [13, 32],
    },
    () => desenharEscudo(escultor),
  );

  // A saia murcha e o peitoral, que é rígido, tomba para a frente
  escultor.achatar({ chao: CHAO, centro: 26, parte: tronco }, () => {
    escultor.mover({ y: 5 * joelhos }, () => desenharSaia(escultor, 0));
  });
  escultor.mover(
    {
      x: 2 * tronco,
      y: misturar(9 * joelhos, 17, tronco),
      angulo: 0.35 * tronco,
      pivo: [26, 28],
    },
    () => desenharPeitoral(escultor),
  );

  // Elmo: a última peça. Rola para a frente e o fogo dos olhos se apaga.
  const rolagem = Math.max(0, queda - 0.55) * 12;
  const olhos = queda < 0.42 ? FOGO_DOS_OLHOS : null;
  escultor.mover(
    {
      x: 10 * elmo + rolagem,
      y: misturar(9 * joelhos, 27, elmo),
      angulo: elmo * 0.7 + rolagem * 0.12,
      pivo: [27, 14],
    },
    () => desenharElmo(escultor, olhos),
  );
}

/* ==================== ANIMAÇÕES ==================== */

export const ANIMACOES_DO_LANCEIRO = {
  parado: criarCiclo(6, (fase) => {
    const respiro = Math.sin(fase * Math.PI * 2);
    return { descer: respiro > 0.3 ? 1 : 0, inclinacao: respiro * 0.7, ondaDaCapa: fase };
  }),
  andar: criarCiclo(8, (fase) => ({
    fase,
    // O corpo sobe quando uma perna passa pela outra: duas vezes por ciclo.
    descer: Math.cos(fase * Math.PI * 4) > 0 ? 1 : 0,
    inclinacao: 1,
    capaAoVento: 0.15,
    ondaDaCapa: fase,
  })),
  /** Joga o peso para trás e abaixa: quanto mais baixo, mais perto da investida. */
  preparar: criarSequencia(5, (parte) => ({
    inclinacao: misturar(-1, -9, parte),
    descer: misturar(0, 4, parte),
    afastarPes: misturar(0, 4, parte),
    ondaDaCapa: parte * 0.5,
    mao: [misturar(25, 17, parte), misturar(34, 35, parte)],
  })),
  investir: criarCiclo(4, (fase) => ({
    fase,
    passada: 9,
    inclinacao: 11,
    descer: 3,
    capaAoVento: 1,
    ondaDaCapa: fase,
    mao: [33, 34],
  })),
  /** Freia com o corpo ainda indo para a frente e se endireita. */
  recuperar: criarSequencia(4, (parte) => ({
    afastarPes: misturar(4, 1, parte),
    inclinacao: misturar(8, 0, parte),
    descer: misturar(4, 0, parte),
    capaAoVento: misturar(0.6, 0, parte),
    ondaDaCapa: parte,
    mao: [misturar(30, 25, parte), 35],
  })),
  /** Zonzo depois de bater na parede: o corpo roda de um lado para o outro. */
  atordoado: criarCiclo(6, (fase) => ({
    inclinacao: Math.sin(fase * Math.PI * 2) * 5 - 1,
    descer: 3 + Math.round(Math.cos(fase * Math.PI * 2)),
    afastarPes: 2,
    ondaDaCapa: fase,
    mao: [24, 38],
  })),
  trancoParaTras: [
    { inclinacao: -8, descer: 1, afastarPes: 1, capaAoVento: 0.1, mao: [22, 34] },
    { inclinacao: -4, afastarPes: 1, mao: [24, 34] },
  ],
  trancoParaFrente: [
    { inclinacao: 8, descer: 2, afastarPes: 1, capaAoVento: 0.3, mao: [27, 34] },
    { inclinacao: 4, descer: 1, afastarPes: 1, capaAoVento: 0.2, mao: [26, 34] },
  ],
  morrer: criarSequencia(14, (queda) => ({ queda })),
};
