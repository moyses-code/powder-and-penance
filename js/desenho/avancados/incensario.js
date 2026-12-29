/**
 * INCENSÁRIO: um padre queimado que não para de andar, girando na corrente um
 * incensário em forma de caveira. É o fogo dele que deixa as brasas no chão.
 *
 * O incensário faz parte do corpo: gira em volta da mão erguida, passando pela
 * frente e por trás dele, e solta fumaça e fagulhas pelo caminho.
 *
 * O corpo tem 48 x 54, olha para a direita e pisa em y = 51. As poses de cada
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

const CHAO = 51;
const ESCURO = '#120c0b';
const FOGO = { fora: '#d8481e', meio: '#ff9a3c', dentro: '#ffe08a' };
const FUMACA = ['#8c857c', '#6d6761', '#4f4b48'];
const COR_DA_CINZA = [96, 90, 86];

export const CORPO_DO_INCENSARIO = { largura: 48, altura: 54, margem: 30, margemDeCima: 22 };

/** O que uma pose tem quando ninguém diz o contrário. */
const POSE_PADRAO = {
  fase: null, // momento do passo, de 0 a 1; null = parado
  giro: 0.1, // posição do incensário no círculo, de 0 a 1
  inclinacao: 0,
  descer: 0,
  balanco: 0, // a barra do manto, de -1 a 1
};

const MAO = [42, 13];
const CIRCULO = { raioX: 23, raioY: 7, abaixoDaMao: 17 };

export function desenharIncensario(escultor, poseParcial) {
  if (poseParcial.queda !== undefined) {
    desenharMorte(escultor, poseParcial.queda);
    return;
  }
  const pose = { ...POSE_PADRAO, ...poseParcial };
  const dobra = { base: 44, quantidade: pose.inclinacao, descer: pose.descer };
  const mao = [MAO[0] + pose.inclinacao, MAO[1] + pose.descer];
  const incensario = calcularPontoDoGiro(mao, pose.giro);

  // Na metade de trás do círculo, o incensário passa por trás do corpo.
  if (!incensario.estaNaFrente) desenharGiro(escultor, mao, pose.giro);
  desenharPes(escultor, pose.fase);
  escultor.inclinar(dobra, () => {
    desenharBracoSolto(escultor, pose.balanco);
    desenharManto(escultor, pose);
    desenharCabeca(escultor);
  });
  if (incensario.estaNaFrente) desenharGiro(escultor, mao, pose.giro);
  desenharBracoErguido(escultor, [34 + pose.inclinacao * 0.7, 27 + pose.descer], mao);
}

/* ==================== PARTES DO CORPO ==================== */

function desenharPes(escultor, fase) {
  let peDeTras = [31, CHAO];
  let peDaFrente = [20, CHAO];
  if (fase !== null) {
    const passo = calcularPasso(fase, 6, 3);
    const outroPasso = calcularPasso(fase + 0.5, 6, 3);
    peDeTras = [28 + passo.x, CHAO + passo.y];
    peDaFrente = [23 + outroPasso.x, CHAO + outroPasso.y];
  }
  for (const [[x, y], claridade] of [
    [peDeTras, -0.6],
    [peDaFrente, 0],
  ]) {
    escultor.haste('queimado', [x, y - 8], [x, y - 2], 4, claridade);
    escultor.peca(
      'queimado',
      [
        [x - 3, y - 3],
        [x + 3, y - 3],
        [x + 6, y],
        [x - 3, y],
      ],
      claridade + 0.4,
    );
  }
}

function desenharManto(escultor, { balanco, giro }) {
  const b = balanco;
  escultor.peca('mantoClaro', [
    [17, 22],
    [33, 22],
    [36, 34],
    [40 + b, 47],
    [35 + b, 45],
    [31 + b, 48],
    [26 + b, 45],
    [21 + b, 48],
    [16 + b, 45],
    [10 + b, 47],
    [14, 34],
  ]);
  // Dobras fundas do pano
  escultor.linha('#665546', [20, 30], [17 + b, 44]);
  escultor.linha('#665546', [31, 30], [34 + b, 44]);

  // A barra já virou carvão, comida pelo fogo
  escultor.peca('queimado', [
    [13 + b * 0.6, 40],
    [17 + b, 37],
    [20 + b, 41],
    [24 + b, 38],
    [29 + b, 41],
    [33 + b, 37],
    [38 + b * 0.6, 41],
    [40 + b, 48],
    [36 + b, 46],
    [32 + b, 49],
    [27 + b, 46],
    [22 + b, 49],
    [16 + b, 46],
    [9 + b, 48],
  ]);
  desenharBrasasDaBarra(escultor, b, giro);

  // Estola com cruzes, chamuscada nas pontas
  for (const [x, claridade] of [
    [21, -0.2],
    [28, 0.3],
  ]) {
    escultor.peca(
      'panoVermelho',
      [
        [x, 22],
        [x + 4, 22],
        [x + 4.5 + b * 0.5, 39],
        [x + 2 + b * 0.5, 41],
        [x + b * 0.5, 38],
      ],
      claridade,
    );
    escultor.detalhe('#e3b04b', x + 2, 28, 1, 5);
    escultor.detalhe('#e3b04b', x + 1, 30, 3, 1);
  }
  // Ombros queimados
  escultor.peca('queimado', [
    [16, 24],
    [19, 21],
    [24, 22],
    [21, 25],
    [19, 29],
    [16, 28],
  ]);
}

/** Pontos acesos que piscam na beirada, cada um na sua vez. */
function desenharBrasasDaBarra(escultor, balanco, tempo) {
  const beirada = [
    [13, 41],
    [17, 38],
    [21, 42],
    [24, 39],
    [29, 42],
    [33, 38],
    [37, 41],
    [15, 46],
    [27, 45],
    [35, 45],
  ];
  beirada.forEach(([x, y], indice) => {
    const brilho = Math.sin((tempo + indice * 0.37) * Math.PI * 2);
    const cor = brilho > 0.4 ? FOGO.dentro : brilho > -0.4 ? FOGO.meio : FOGO.fora;
    escultor.detalhe(cor, x + balanco, y, indice % 3 === 0 ? 2 : 1, 1);
  });
}

function desenharCabeca(escultor) {
  // Rosto carbonizado
  escultor.peca('queimado', [
    [19, 14],
    [33, 14],
    [34, 20],
    [31, 26],
    [24, 27],
    [19, 22],
  ]);
  for (const x of [25, 30]) {
    escultor.detalhe(FOGO.fora, x, 17, 3, 2);
    escultor.detalhe(FOGO.dentro, x + 1, 17, 1, 1);
  }
  escultor.marcar('olhos', 29, 17);
  // Boca rachada, com brasa dentro
  escultor.linha(FOGO.fora, [25, 23], [31, 22]);
  escultor.detalhe(FOGO.meio, 28, 22);
  desenharMitra(escultor);
}

/** Chapéu de bispo, com um lado comido pelo fogo. */
function desenharMitra(escultor) {
  escultor.peca('mantoClaro', [
    [18, 15],
    [16, 6],
    [21, -3],
    [26, -7],
    [28, -3],
    [31, -2],
    [36, 6],
    [34, 15],
  ]);
  // Pedaço queimado
  escultor.peca('queimado', [
    [26, -7],
    [28, -3],
    [31, -2],
    [36, 6],
    [35, 10],
    [31, 5],
    [30, 1],
    [27, -1],
    [24, -5],
  ]);
  escultor.linha(FOGO.meio, [28, 0], [30, 3]);
  escultor.linha(FOGO.fora, [31, 5], [33, 10]);
  escultor.detalhe(FOGO.dentro, 30, 3);
  // Faixa e cruz de ouro gasto
  escultor.haste('ouro', [18, 13], [34, 13], 3);
  escultor.haste('ouro', [23, 0], [23, 10], 2.2);
  escultor.haste('ouro', [20, 4], [26, 4], 2.2);
}

function desenharBracoSolto(escultor, balanco) {
  escultor.haste('mantoClaro', [18, 26], [13 - balanco, 35], 7, -0.7);
  escultor.haste('queimado', [13 - balanco, 35], [14 - balanco, 41], 3.4, 0);
}

/** Manga larga que escorrega e mostra o braço queimado segurando a corrente. */
function desenharBracoErguido(escultor, ombro, mao) {
  const cotovelo = calcularDobra(ombro, mao, 8.5, -1);
  escultor.haste('queimado', cotovelo, mao, 3.8, 0.6);
  escultor.haste('mantoClaro', ombro, cotovelo, 6.5, 0.3);
  escultor.disco('mantoClaro', cotovelo[0], cotovelo[1], 3.6, 0.1);
  escultor.disco('queimado', mao[0], mao[1], 2.8, 0.9);
}

/* ==================== INCENSÁRIO ==================== */

/** O círculo é deitado: visto de lado, vira uma elipse em volta da mão. */
function calcularPontoDoGiro([x, y], giro) {
  const angulo = giro * Math.PI * 2;
  return {
    x: x - 11 + Math.cos(angulo) * CIRCULO.raioX,
    y: y + CIRCULO.abaixoDaMao + Math.sin(angulo) * CIRCULO.raioY,
    estaNaFrente: Math.sin(angulo) >= 0,
  };
}

function desenharGiro(escultor, mao, giro) {
  desenharRastro(escultor, mao, giro);
  const { x, y } = calcularPontoDoGiro(mao, giro);
  desenharCorrente(escultor, mao, [x, y - 9]);
  // A força do giro joga a caveira para fora.
  const angulo = -Math.cos(giro * Math.PI * 2) * 0.55;
  escultor.mover({ x, y, angulo }, () => desenharCaveira(escultor));
}

/** Fumaça e fagulhas ficam no caminho por onde o incensário passou. */
function desenharRastro(escultor, mao, giro) {
  for (let i = 7; i >= 1; i--) {
    const { x, y } = calcularPontoDoGiro(mao, giro - i * 0.05);
    const raio = 3.4 - i * 0.38;
    const alto = y - 5 - i * 1.5;
    escultor.vazio(FUMACA[Math.min(2, Math.floor(i / 3))], criarBolha(x, alto, raio));
    if (i % 2 === 1) {
      escultor.detalhe(i < 4 ? FOGO.dentro : FOGO.meio, x + (i % 3) - 1, y + 3 + i * 0.8);
    }
  }
}

function criarBolha(x, y, raio) {
  return [
    [x - raio, y],
    [x - raio * 0.6, y - raio * 0.8],
    [x + raio * 0.5, y - raio],
    [x + raio, y],
    [x + raio * 0.5, y + raio * 0.8],
    [x - raio * 0.6, y + raio * 0.8],
  ];
}

function desenharCorrente(escultor, inicio, fim) {
  const elos = Math.max(4, Math.round(Math.hypot(fim[0] - inicio[0], fim[1] - inicio[1]) / 2.4));
  for (let i = 0; i <= elos; i++) {
    const parte = i / elos;
    const x = misturar(inicio[0], fim[0], parte);
    const y = misturar(inicio[1], fim[1], parte) + Math.sin(parte * Math.PI) * 1.5;
    escultor.detalhe(i % 2 === 0 ? '#f0cd75' : '#8a6328', x, y, 2, i % 2 === 0 ? 2 : 1);
  }
}

/** Caveira de ouro velho, com o fogo saindo pelos olhos. O (0, 0) é o centro. */
function desenharCaveira(escultor) {
  escultor.haste('ouro', [0, -9], [0, -6], 3, 0.6);
  escultor.disco('ouro', 0, -1, 6.8, -0.1);
  escultor.peca(
    'ouro',
    [
      [-4.5, 4],
      [4.5, 4],
      [3.5, 10],
      [-3.5, 10],
    ],
    -0.1,
  );
  for (const lado of [-1, 1]) {
    escultor.vazio(ESCURO, criarBolha(lado * 3.2, -0.5, 2.6));
    escultor.vazio(FOGO.meio, criarBolha(lado * 3.2, 0, 1.6));
    escultor.detalhe(FOGO.dentro, lado * 3.2, 0);
  }
  escultor.detalhe(ESCURO, -0.5, 3, 1, 2);
  for (const x of [-2.5, 0, 2.5]) escultor.linha(ESCURO, [x, 6], [x, 9]);
  escultor.linha(FOGO.fora, [-3, 5], [3, 5]);
}

/* ==================== MORTE ==================== */

/**
 * A caveira cai e quebra, o fogo pega no manto e sobe até a cabeça. Ele vira um
 * monte de cinzas, e a mitra pousa em cima.
 */
function desenharMorte(escultor, { largar, quebrar, fogo, cinza }) {
  const TOPO_DO_MONTE = 42;
  const joelhos = 5 * fogo;

  if (cinza < 1) {
    desenharPes(escultor, null);
    escultor.inclinar({ base: 44, quantidade: -3 * largar, descer: joelhos }, () => {
      desenharBracoSolto(escultor, -2);
      desenharManto(escultor, { balanco: 0, giro: fogo * 3 });
      desenharRostoSemMitra(escultor);
    });
    const mao = [MAO[0] + 2 * largar, misturar(MAO[1], 20, largar) + joelhos];
    desenharBracoErguido(escultor, [33, 27 + joelhos], mao);
  }
  if (cinza > 0) {
    escultor.esfarelar(cinza, { topo: 14, chao: CHAO, cor: COR_DA_CINZA, subida: 12 });
    desenharMonteDeCinzas(escultor, cinza, TOPO_DO_MONTE);
  }
  if (fogo > 0 && cinza < 0.9) desenharFogoNoManto(escultor, fogo, cinza);

  // A mitra fica no ar enquanto há cabeça e depois desce com as cinzas.
  const queda = cairComQuique(Math.max(0, (cinza - 0.25) / 0.75));
  const alturaDaMitra = misturar(joelhos, TOPO_DO_MONTE - 13, queda);
  escultor.mover(
    { x: misturar(-2 * largar, 0, queda), y: alturaDaMitra, angulo: 0.24 * queda, pivo: [26, 14] },
    () => desenharMitra(escultor),
  );
  desenharCaveiraCaindo(escultor, largar, quebrar);
}

function desenharRostoSemMitra(escultor) {
  escultor.peca('queimado', [
    [19, 14],
    [33, 14],
    [34, 20],
    [31, 26],
    [24, 27],
    [19, 22],
  ]);
  for (const x of [25, 30]) escultor.detalhe(FOGO.dentro, x, 17, 3, 2);
  escultor.vazio(FOGO.fora, criarBolha(28, 23, 2.4)); // grito
}

function desenharCaveiraCaindo(escultor, largar, quebrar) {
  const x = misturar(51, 53, largar);
  const y = misturar(24, CHAO - 7, largar ** 2);
  if (quebrar === 0) {
    // A corrente escapa da mão e vem atrás
    desenharCorrente(escultor, [x - 6, misturar(12, y - 12, largar ** 2)], [x, y - 9]);
    escultor.mover({ x, y, angulo: 0.5 * largar }, () => desenharCaveira(escultor));
    return;
  }
  // Duas metades e a corrente caída entre elas
  const abrir = cairComQuique(quebrar);
  escultor.haste('ouro', [x - 12, CHAO - 1], [x - 6, CHAO - 2], 1.6);
  for (const lado of [-1, 1]) {
    escultor.mover(
      { x: x + lado * (1 + 5 * abrir), y: CHAO - 4, angulo: lado * 0.7 * abrir },
      () => {
        escultor.peca(
          'ouro',
          [
            [-lado, -8],
            [lado * 4, -6],
            [lado * 6, -1],
            [lado * 4, 4],
            [-lado, 4],
            [lado, 0],
            [-lado, -4],
          ],
          lado * 0.3,
        );
        escultor.vazio(ESCURO, criarBolha(lado * 3, -1, 1.8));
      },
    );
  }
  if (quebrar < 1) desenharLabareda(escultor, x, CHAO, 6 * (1 - quebrar) + 2, 16 * (1 - quebrar));
}

/** O fogo começa na barra e sobe; quando vira cinza, ele baixa de novo. */
function desenharFogoNoManto(escultor, fogo, cinza) {
  const altura = 40 * fogo * (1 - cinza);
  for (const [x, parte, largura] of [
    [13, 0.55, 5],
    [20, 0.8, 6],
    [37, 0.6, 5],
    [31, 0.9, 6],
    [26, 1, 7],
  ]) {
    const oscilar = Math.sin(fogo * 17 + cinza * 13 + x) * 3;
    desenharLabareda(escultor, x, CHAO, largura, altura * parte + oscilar, oscilar);
  }
}

/** Três línguas de fogo, uma dentro da outra. */
function desenharLabareda(escultor, x, chao, largura, altura, torcida = 0) {
  if (altura < 3) return;
  for (const [cor, parte] of [
    [FOGO.fora, 1],
    [FOGO.meio, 0.66],
    [FOGO.dentro, 0.34],
  ]) {
    const l = largura * parte;
    const a = altura * parte;
    escultor.vazio(cor, [
      [x - l, chao],
      [x - l * 0.9, chao - a * 0.35],
      [x - l * 0.3 + torcida * 0.3, chao - a * 0.65],
      [x + torcida, chao - a],
      [x + l * 0.4 + torcida * 0.3, chao - a * 0.55],
      [x + l, chao - a * 0.3],
      [x + l, chao],
    ]);
  }
}

function desenharMonteDeCinzas(escultor, parte, topo) {
  const altura = (CHAO - topo) * parte;
  escultor.peca('cinza', [
    [26 - 19 * parte, CHAO],
    [26 - 12 * parte, CHAO - altura * 0.5],
    [26 - 5 * parte, CHAO - altura * 0.95],
    [27, CHAO - altura],
    [26 + 8 * parte, CHAO - altura * 0.7],
    [26 + 13 * parte, CHAO - altura * 0.35],
    [26 + 19 * parte, CHAO],
  ]);
  for (const [x, y] of [
    [16, 49],
    [21, 46],
    [33, 47],
    [37, 49],
    [28, 49],
  ]) {
    if (parte > 0.5) escultor.detalhe(x % 2 === 0 ? FOGO.fora : FOGO.meio, x, y);
  }
}

/** Uma parte de um intervalo: 0 antes de "inicio", 1 depois de "fim". */
function trecho(parte, inicio, fim) {
  return Math.min(1, Math.max(0, (parte - inicio) / (fim - inicio)));
}

/* ==================== ANIMAÇÕES ==================== */

export const ANIMACOES_DO_INCENSARIO = {
  parado: criarCiclo(10, (fase) => ({
    giro: fase,
    balanco: Math.sin(fase * Math.PI * 2) * 0.6,
    descer: fase < 0.5 ? 1 : 0,
  })),
  // Dois passos por volta do incensário, então o ciclo é mais comprido.
  andar: criarCiclo(14, (fase) => ({
    fase,
    giro: fase,
    inclinacao: 2,
    balanco: Math.sin(fase * Math.PI * 4) * 1.4,
    descer: Math.abs(Math.sin(fase * Math.PI * 2)) > 0.7 ? 0 : 1,
  })),
  trancoParaTras: [
    { inclinacao: -5, giro: 0.12, balanco: 2 },
    { inclinacao: -2, giro: 0.2, balanco: 1 },
  ],
  trancoParaFrente: [
    { inclinacao: 6, giro: 0.05, balanco: -2, descer: 1 },
    { inclinacao: 4, giro: 0.12, balanco: -1 },
  ],
  morrer: criarSequencia(26, (parte) => ({
    queda: {
      largar: trecho(parte, 0, 0.18),
      quebrar: trecho(parte, 0.18, 0.4),
      fogo: trecho(parte, 0.2, 0.58),
      cinza: trecho(parte, 0.56, 1),
    },
  })),
};
