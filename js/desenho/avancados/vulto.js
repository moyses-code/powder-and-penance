/**
 * VULTO: o fantasma de uma noiva, de véu comprido, coroa de flores secas e
 * nenhum rosto. As mãos são garras compridas demais, com juntas a mais.
 *
 * Não tem pernas: flutua. A transparência e o rastro que ele deixa enquanto não
 * pode ser ferido são feitos pelo renderizador (desenharInimigoAnimado).
 *
 * O corpo tem 48 x 54 e olha para a direita. As poses de cada animação ficam no
 * fim do arquivo.
 */

import { calcularDobra, criarCiclo, criarSequencia, misturar } from '../escultor.js';

const CHAO = 51;
const VAZIO = '#080a14';
const COR_DA_FUMACA = [150, 166, 204];

export const CORPO_DO_VULTO = {
  largura: 48,
  altura: 54,
  margem: 52,
  margemDeCima: 28,
  corDoContorno: '#10142a',
};

/** O que uma pose tem quando ninguém diz o contrário. */
const POSE_PADRAO = {
  onda: 0, // de 0 a 1, momento da ondulação dos panos
  vento: 0.3, // quanto o véu é levado para trás
  inclinacao: 0,
  subir: 0, // altura da flutuação
  // Onde fica cada pulso, para onde a mão aponta (radianos) e o quanto ela abre
  garraDaFrente: { pulso: [37, 30], angulo: 1.2, abertura: 0.5 },
  garraDeTras: { pulso: [12, 30], angulo: 1.95, abertura: 0.5 },
};

export function desenharVulto(escultor, poseParcial) {
  if (poseParcial.queda !== undefined) {
    desenharMorte(escultor, poseParcial.queda);
    return;
  }
  const pose = { ...POSE_PADRAO, ...poseParcial };
  escultor.mover({ x: 0, y: -pose.subir }, () => desenharInteiro(escultor, pose));
}

function desenharInteiro(escultor, pose) {
  const dobra = { base: 44, quantidade: pose.inclinacao, descer: 0 };
  escultor.inclinar(dobra, () => {
    desenharVeuDeTras(escultor, pose);
    desenharBraco(escultor, [18, 25], pose.garraDeTras, -1);
    desenharVestido(escultor, pose);
    desenharCabeca(escultor, pose);
  });
  // O braço da frente não entra na inclinação: a garra tem que chegar ao ponto certo.
  desenharBraco(escultor, [30 + pose.inclinacao * 0.6, 25], pose.garraDaFrente, 0.2);
}

/* ==================== PARTES DO CORPO ==================== */

/** Ondulação de uma ponta de pano. "atraso" faz cada ponta mexer na sua vez. */
function ondular(onda, atraso) {
  return Math.sin((onda - atraso) * Math.PI * 2);
}

function desenharVeuDeTras(escultor, { onda, vento }) {
  const recuo = vento * 18;
  escultor.peca(
    'veu',
    [
      [27, 1],
      [17, 3],
      [12 - recuo * 0.3, 15],
      [8 - recuo * 0.7, 30],
      [-3 - recuo * 1.4, 46 + ondular(onda, 0) * 2 - vento * 6],
      [3 - recuo * 1.1, 44 - vento * 5],
      [1 - recuo * 1.1, 53 + ondular(onda, 0.2) * 2 - vento * 6],
      [9 - recuo * 0.8, 47 - vento * 3],
      [11 - recuo * 0.7, 53 + ondular(onda, 0.4) * 1.5 - vento * 2],
      [24, 40],
      [28, 20],
    ],
    -1,
  );
}

function desenharVestido(escultor, { onda, vento }) {
  const recuo = vento * 9;
  // Saia que termina em farrapos, sem pés
  escultor.peca('vestidoDeNoiva', [
    [18, 34],
    [31, 34],
    [35 - recuo * 0.2, 44],
    [36 - recuo + ondular(onda, 0.1), 51],
    [31 - recuo * 0.7, 46],
    [28 - recuo + ondular(onda, 0.35), CHAO + 2],
    [24 - recuo * 0.7, 46],
    [20 - recuo + ondular(onda, 0.6), 52],
    [17 - recuo * 0.6, 45],
    [12 - recuo + ondular(onda, 0.85), 49],
    [14 - recuo * 0.4, 42],
  ]);
  // Corpete apertado, com as costelas marcadas
  escultor.peca(
    'vestidoDeNoiva',
    [
      [17, 22],
      [32, 22],
      [31, 30],
      [29, 37],
      [20, 37],
      [18, 30],
    ],
    0.5,
  );
  for (const y of [27, 30, 33]) {
    escultor.linha('#4f5680', [19, y], [23, y + 1]);
    escultor.linha('#4f5680', [27, y + 1], [30, y]);
  }
  escultor.linha('#2f3252', [25, 24], [25, 37]);
  // Rasgo por onde se vê que não há nada dentro
  escultor.vazio(VAZIO, [
    [20, 39],
    [24, 38],
    [22, 45],
    [19, 44],
  ]);
}

function desenharCabeca(escultor, { onda, vento }) {
  // Véu por cima da cabeça, aberto na frente
  escultor.peca('veu', [
    [17, 14],
    [19, 5],
    [25, 1],
    [32, 3],
    [36, 10],
    [37, 19],
    [34 + ondular(onda, 0.5) * 0.6, 28],
    [27, 26],
    [19 - vento * 3, 30],
    [15 - vento * 5, 24],
  ]);
  // O rosto que não existe
  escultor.vazio(VAZIO, [
    [25, 9],
    [30, 6],
    [34, 9],
    [35, 16],
    [32, 23],
    [27, 22],
    [24, 16],
  ]);
  escultor.linha('#e6eefb', [24, 9], [23, 17]);
  escultor.linha('#b8c8e6', [23, 17], [27, 24]);
  escultor.marcar('olhos', 30, 15);
  desenharCoroa(escultor);
}

/** Flores secas presas em um arame de espinhos. */
function desenharCoroa(escultor) {
  escultor.haste('madeira', [18, 8], [25, 4], 2.2);
  escultor.haste('madeira', [25, 4], [35, 7], 2.2);
  for (const [x, y, raio, claridade] of [
    [18, 8, 2, -0.6],
    [22, 4, 2.4, 0.3],
    [28, 2.5, 1.9, -0.3],
    [33, 5, 2.4, 0.5],
  ]) {
    escultor.disco('florSeca', x, y, raio, claridade);
    escultor.detalhe('#d8c08a', x, y);
  }
  // Folhas mortas entre as flores e galhos espetados para cima
  for (const [x, y] of [
    [20, 6],
    [25, 3],
    [31, 3],
    [36, 7],
  ]) {
    escultor.detalhe('#6f6a3c', x, y, 2, 1);
    escultor.detalhe('#8d8450', x, y - 1);
  }
  escultor.linha('#4a3527', [20, 3], [17, -1]);
  escultor.linha('#4a3527', [25, 2], [25, -3]);
  escultor.linha('#4a3527', [31, 2], [34, -3]);
}

/* ==================== GARRAS ==================== */

/** Braço seco com um cotovelo pontudo e a mão enorme na ponta. */
function desenharBraco(escultor, ombro, { pulso, angulo, abertura, alcance = 1 }, claridade) {
  const cotovelo = calcularDobra(ombro, pulso, 11, claridade < 0 ? 1 : -1);
  escultor.haste('vestidoDeNoiva', ombro, cotovelo, 5.4, claridade);
  escultor.haste('carneMorta', cotovelo, pulso, 4.2, claridade + 0.3);
  escultor.disco('carneMorta', cotovelo[0], cotovelo[1], 2.6, claridade + 0.4);
  escultor.mover({ x: pulso[0], y: pulso[1], angulo }, () =>
    desenharGarra(escultor, abertura, alcance, claridade),
  );
}

/**
 * Dedos compridos, tortos e desiguais, com um nó em cada junta e unha preta.
 * Aponta para a direita; o (0, 0) é o pulso.
 */
const DEDOS = [
  { lado: -1.35, tamanho: 14 },
  { lado: -0.6, tamanho: 22 },
  { lado: 0.05, tamanho: 25 },
  { lado: 0.7, tamanho: 19 },
  { lado: 1.7, tamanho: 12 },
];

function desenharGarra(escultor, abertura, alcance, claridade) {
  escultor.disco('carneMorta', 2.5, 0, 5.2, claridade + 0.2);
  for (const { lado, tamanho } of DEDOS) {
    const comprimento = tamanho * alcance;
    const direcao = lado * abertura;
    const curva = lado <= 0 ? 0.55 : -0.55; // as pontas se fecham, como um gancho
    const base = [3, lado * 2.8];
    const junta = andar(base, direcao, comprimento * 0.42);
    const outraJunta = andar(junta, direcao + curva * 0.5, comprimento * 0.3);
    const ponta = andar(outraJunta, direcao + curva * 1.5, comprimento * 0.42);
    escultor.haste('carneMorta', base, junta, 3.4, claridade + 0.5);
    escultor.haste('carneMorta', junta, outraJunta, 2.8, claridade + 0.5);
    escultor.disco('carneMorta', junta[0], junta[1], 2.4, claridade + 1);
    escultor.disco('carneMorta', outraJunta[0], outraJunta[1], 1.9, claridade + 0.9);
    escultor.haste('unhaPodre', outraJunta, ponta, 2.3, claridade + 0.6); // unha
  }
  // Carne aberta no dorso da mão
  escultor.vazio('#6b1a26', [
    [1, -2],
    [5, -1],
    [4, 2],
    [1, 1],
  ]);
}

function andar([x, y], angulo, distancia) {
  return [x + Math.cos(angulo) * distancia, y + Math.sin(angulo) * distancia];
}

/* ==================== MORTE ==================== */

/**
 * O próprio véu a puxa para dentro: o corpo encolhe até sumir. O véu cai vazio,
 * com a coroa em cima, e vira fumaça.
 */
function desenharMorte(escultor, { sugar, cair, fumaca }) {
  if (sugar < 1)
    desenharCorpoEncolhendo(escultor, sugar, () => desenharVeuVazio(escultor, cair, sugar));
  else desenharVeuVazio(escultor, cair, sugar);

  if (fumaca > 0) {
    escultor.esfarelar(fumaca, { topo: 34, chao: CHAO, cor: COR_DA_FUMACA, subida: 26 });
    desenharFumaca(escultor, fumaca);
  }
}

/** Rolos de fumaça que sobem do pano, incham e somem, um depois do outro. */
function desenharFumaca(escultor, parte) {
  for (const [x, atraso, tamanho] of [
    [14, 0.1, 4],
    [34, 0.2, 4.5],
    [23, 0.3, 5],
    [40, 0.42, 3.5],
    [18, 0.5, 4],
  ]) {
    const vida = (parte - atraso) / 0.5;
    if (vida <= 0 || vida >= 1) continue;
    const raio = Math.sin(vida * Math.PI) * tamanho;
    const y = CHAO - 5 - vida * 34;
    escultor.disco('veu', x + Math.sin(vida * 5 + x) * 4, y, raio, 0.6);
    escultor.disco('veu', x + Math.sin(vida * 5 + x) * 2 - 3, y + 5, raio * 0.6, 0.2);
  }
}

/** Tudo o que é dela caminha para dentro do véu, que fica entre os dois braços. */
function desenharCorpoEncolhendo(escultor, sugar, desenharVeu) {
  const CENTRO = [27, 16];
  const escala = 1 - sugar;
  const levar = ([x, y]) => [misturar(CENTRO[0], x, escala), misturar(CENTRO[1], y, escala)];
  const criarGarra = (pulso, angulo) => ({
    pulso: levar(pulso),
    angulo,
    abertura: 0.9,
    alcance: 0.2 + 0.8 * escala,
  });
  const saia = [
    [17, 22],
    [32, 22],
    [34, 44],
    [28, 53],
    [22, 46],
    [14, 50],
  ];
  desenharBraco(escultor, levar([18, 25]), criarGarra([8, 14], -2.2), -1);
  escultor.peca('vestidoDeNoiva', saia.map(levar));
  desenharVeu();
  desenharBraco(escultor, levar([31, 25]), criarGarra([44, 14], -0.9), 0.2);
}

/** "cair" vai do véu ainda de pé, em volta do vazio, até o pano no chão. */
function desenharVeuVazio(escultor, cair, sugar) {
  const y = (alto, baixo) => misturar(alto, baixo, cair);
  const aperto = Math.sin(sugar * Math.PI) * 3; // o pano repuxa para dentro
  escultor.peca('veu', [
    [misturar(16, 9, cair) + aperto, y(14, 47)],
    [misturar(19, 15, cair), y(5, 40)],
    [misturar(25, 24, cair), y(1, 35)],
    [misturar(33, 33, cair), y(4, 39)],
    [misturar(37, 42, cair) - aperto, y(14, 47)],
    [misturar(37, 46, cair) - aperto, y(34, CHAO)],
    [misturar(31, 34, cair), y(44, CHAO - 1)],
    [misturar(26, 24, cair), y(48, CHAO)],
    [misturar(18, 14, cair), y(43, CHAO - 1)],
    [misturar(10, 1, cair) + aperto, y(46, CHAO)],
  ]);
  // Por dentro não há mais ninguém
  escultor.vazio(VAZIO, [
    [misturar(25, 24, cair), y(9, 43)],
    [misturar(31, 31, cair), y(7, 42)],
    [misturar(35, 37, cair), y(15, 48)],
    [misturar(32, 32, cair), y(25, CHAO - 1)],
    [misturar(26, 26, cair), y(22, CHAO - 1)],
  ]);
  for (const x of [13, 19, 40]) {
    escultor.linha(
      '#5d6c9b',
      [misturar(20, x, cair), y(28, 46)],
      [misturar(18, x, cair), y(42, 50)],
    );
  }
  escultor.mover({ x: -2 * cair, y: 34 * cair, angulo: 0.12 * cair, pivo: [26, 5] }, () =>
    desenharCoroa(escultor),
  );
}

/** Uma parte de um intervalo: 0 antes de "inicio", 1 depois de "fim". */
function trecho(parte, inicio, fim) {
  return Math.min(1, Math.max(0, (parte - inicio) / (fim - inicio)));
}

/* ==================== ANIMAÇÕES ==================== */

/** Garras penduradas, balançando com o corpo. */
function flutuar(fase, vento) {
  const balanco = Math.sin(fase * Math.PI * 2);
  return {
    onda: fase,
    vento,
    subir: 2 + balanco * 1.5,
    garraDaFrente: {
      pulso: [39 - vento * 4, 29 + balanco],
      angulo: 1.15 + vento * 0.4,
      abertura: 0.5,
    },
    garraDeTras: {
      pulso: [11 - vento * 5, 29 - balanco],
      angulo: 2 + vento * 0.4,
      abertura: 0.5,
    },
  };
}

export const ANIMACOES_DO_VULTO = {
  parado: criarCiclo(6, (fase) => flutuar(fase, 0.2)),
  andar: criarCiclo(8, (fase) => ({ ...flutuar(fase, 0.75), inclinacao: 4 })),
  // Fica sólida de repente, ergue as garras e elas crescem
  preparar: criarSequencia(7, (parte) => {
    const susto = Math.min(1, parte * 3);
    const tremor = parte > 0.4 ? (Math.round(parte * 6) % 2 ? 0.8 : -0.8) : 0;
    return {
      onda: parte * 1.5,
      vento: 0.2,
      inclinacao: -5 * susto,
      subir: 3 * susto,
      garraDaFrente: {
        pulso: [misturar(39, 44, susto) + tremor, misturar(29, 13, susto)],
        angulo: misturar(1.3, -0.75, susto),
        abertura: misturar(0.5, 1, susto),
        alcance: 1 + 0.35 * parte,
      },
      garraDeTras: {
        pulso: [misturar(11, 4, susto) - tremor, misturar(29, 14, susto)],
        angulo: misturar(1.8, -2.1, susto),
        abertura: misturar(0.5, 1, susto),
        alcance: 1 + 0.35 * parte,
      },
    };
  }),
  // As duas garras esticadas para a frente
  investir: criarCiclo(4, (fase) => {
    const bote = Math.sin(fase * Math.PI * 2);
    return {
      onda: fase,
      vento: 1.15,
      inclinacao: 11,
      subir: 1,
      garraDaFrente: {
        pulso: [53 + bote, 27],
        angulo: 0.1,
        abertura: 0.75 + bote * 0.15,
        alcance: 1.35,
      },
      garraDeTras: {
        pulso: [47 - bote, 17],
        angulo: -0.2,
        abertura: 0.75 - bote * 0.15,
        alcance: 1.3,
      },
    };
  }),
  // Exausta: curva-se e as garras arrastam no chão
  recuperar: criarSequencia(6, (parte) => {
    const arfar = Math.sin(parte * Math.PI * 4);
    const volta = trecho(parte, 0.75, 1);
    return {
      onda: parte * 2,
      vento: 0.15,
      inclinacao: misturar(8, 0, volta),
      subir: misturar(-2, 2, volta),
      garraDaFrente: {
        pulso: [44, 33 + arfar],
        angulo: misturar(0.75, 1.3, volta),
        abertura: 0.55,
      },
      garraDeTras: { pulso: [11, 33 - arfar], angulo: misturar(2.2, 1.8, volta), abertura: 0.55 },
    };
  }),
  trancoParaTras: [
    { inclinacao: -6, vento: -0.2, onda: 0.2 },
    { inclinacao: -3, vento: 0, onda: 0.4 },
  ],
  trancoParaFrente: [
    { inclinacao: 6, vento: 0.6, onda: 0.2 },
    { inclinacao: 3, vento: 0.4, onda: 0.4 },
  ],
  morrer: criarSequencia(24, (parte) => ({
    queda: {
      sugar: trecho(parte, 0, 0.42) ** 1.4,
      cair: trecho(parte, 0.38, 0.62) ** 2,
      fumaca: trecho(parte, 0.62, 1),
    },
  })),
};
