/**
 * BESTEIRO: caçador com máscara de corvo, capa de penas e aljava.
 *
 * Recarrega a besta à vista: abaixa a arma, puxa a corda e encaixa a seta. A
 * besta é desenhada em armasDosComuns.js; aqui fica o corpo. Quando morre, some
 * em uma nuvem de penas e só a máscara fica no chão.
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
} from '../escultor.js';
import { sortearPorPixel } from '../materiais.js';

const CHAO = 51;
const FOGO_DOS_OLHOS = '#ffd76a';

const POSE_PADRAO = {
  fase: null, // momento do passo, de 0 a 1; null = parado
  afastarPes: 0,
  inclinacao: 0,
  descer: 0,
  onda: 0, // de 0 a 1, momento do balanço das penas
  ericar: 0, // penas levantadas, de 0 a 1
  mao: [25, 34],
};

export function desenharBesteiro(escultor, poseParcial) {
  if (poseParcial.queda !== undefined) {
    desenharMorte(escultor, poseParcial.queda);
    return;
  }
  const pose = { ...POSE_PADRAO, ...poseParcial };

  desenharPernas(escultor, pose);
  escultor.inclinar({ base: 42, quantidade: pose.inclinacao, descer: pose.descer }, () => {
    desenharAljava(escultor);
    desenharTunica(escultor, Math.sin(pose.onda * Math.PI * 2));
    desenharCapaDePenas(escultor, pose.onda, pose.ericar);
    desenharCapuz(escultor);
    desenharMascara(escultor, FOGO_DOS_OLHOS);
  });
  desenharBraco(escultor, pose);
}

/* ==================== PARTES DO CORPO ==================== */

function desenharPernas(escultor, { fase, afastarPes, descer }) {
  let peDeTras = [30 + afastarPes, CHAO];
  let peDaFrente = [22 - afastarPes, CHAO];
  if (fase !== null) {
    const passoDeTras = calcularPasso(fase, 4, 3);
    const passoDaFrente = calcularPasso(fase + 0.5, 4, 3);
    peDeTras = [28 + passoDeTras.x, CHAO + passoDeTras.y];
    peDaFrente = [24 + passoDaFrente.x, CHAO + passoDaFrente.y];
  }
  desenharPerna(escultor, [28, 38 + descer], peDeTras, -0.8);
  desenharPerna(escultor, [23, 38 + descer], peDaFrente, 0);
}

function desenharPerna(escultor, quadril, [peX, peY], claridade) {
  const TAMANHO_DO_OSSO = 7;
  const tornozelo = [peX - 1, peY - 3];
  const joelho = calcularDobra(quadril, tornozelo, TAMANHO_DO_OSSO);
  escultor.haste('trapoEscuro', quadril, joelho, 5.5, claridade + 0.4);
  escultor.haste('couro', joelho, tornozelo, 5, claridade);
  escultor.peca(
    'couro',
    [
      [peX - 4, peY - 4],
      [peX + 2, peY - 4],
      [peX + 5, peY],
      [peX - 4, peY],
    ],
    claridade,
  );
}

function desenharAljava(escultor) {
  for (const [x, y] of [
    [7, 6],
    [10, 4],
    [13, 5],
  ]) {
    escultor.haste('madeira', [x + 1, y + 2], [x + 4, y + 14], 1.6);
    escultor.peca(
      'osso',
      [
        [x - 1, y],
        [x + 2, y],
        [x + 3, y + 6],
        [x + 1, y + 6],
      ],
      0.3,
    );
  }
  escultor.peca('couro', [
    [8, 15],
    [16, 12],
    [21, 31],
    [14, 34],
  ]);
  escultor.haste('ouro', [8.5, 16], [16, 13], 1.8);
}

function desenharTunica(escultor, balanco) {
  escultor.peca('panoOcre', [
    [19, 21],
    [31, 21],
    [34, 34],
    [35 + balanco, 45],
    [31, 42],
    [28 + balanco, 47],
    [23, 42],
    [18 + balanco, 46],
    [18, 34],
  ]);
  escultor.peca(
    'panoOcre',
    [
      [26, 22],
      [30, 22],
      [32, 41],
      [28, 43],
    ],
    0.7,
  );
  escultor.haste('couro', [18, 33], [34, 33], 3);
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
  // Frasco de veneno preso ao cinto
  escultor.detalhe('#c9bd98', 32, 35, 2, 1);
  escultor.detalhe('#5f9c5a', 31, 36, 4, 3);
  escultor.detalhe('#a9dc86', 32, 36, 1, 2);
}

/** Fileiras de penas de baixo para cima, como telhas: a de cima cobre a de baixo. */
function desenharCapaDePenas(escultor, onda, ericar) {
  const FILEIRAS = 4;
  const PENAS_POR_FILEIRA = 4;
  escultor.peca(
    'plumagem',
    [
      [14, 19],
      [25, 18],
      [24, 34],
      [22, 44],
      [15, 45],
      [9, 41],
      [10, 28],
    ],
    -0.8,
  );

  for (let fileira = FILEIRAS - 1; fileira >= 0; fileira--) {
    for (let coluna = 0; coluna < PENAS_POR_FILEIRA; coluna++) {
      const x = 9 + coluna * 3.8 + (fileira % 2) * 1.6 - fileira * 0.3;
      const y = 20 + fileira * 6;
      // As penas da barra balançam mais que as do ombro.
      const balanco = Math.sin(onda * Math.PI * 2 + coluna * 0.8 + fileira) * fileira * 0.3;
      const ehClara = (coluna + fileira) % 3 === 0;
      desenharPena(escultor, {
        x: x - ericar * 2,
        y,
        angulo: 0.18 - coluna * 0.12 + balanco * 0.12 + ericar * 0.5,
        material: ehClara ? 'plumagemClara' : 'plumagem',
        tamanho: 1.15,
      });
    }
  }
}

function desenharPena(escultor, { x, y, angulo, material, tamanho = 1 }) {
  escultor.mover({ x, y, angulo }, () => {
    escultor.peca(
      material,
      [
        [0, 0],
        [4.5 * tamanho, 0],
        [4.5 * tamanho, 5 * tamanho],
        [2.2 * tamanho, 9 * tamanho],
        [0, 5 * tamanho],
      ],
      0.2,
    );
    escultor.linha('#16222a', [2 * tamanho, 1], [2 * tamanho, 6 * tamanho]); // haste
  });
}

function desenharCapuz(escultor) {
  escultor.peca('plumagem', [
    [14, 21],
    [15, 10],
    [20, 3],
    [27, 1],
    [32, 5],
    [33, 19],
    [29, 24],
    [20, 25],
  ]);
  escultor.peca(
    'plumagemClara',
    [
      [18, 10],
      [22, 4],
      [28, 2],
      [30, 5],
      [24, 8],
      [21, 17],
      [18, 19],
    ],
    0.3,
  );
  // Gola de penas curtas em volta do pescoço
  for (let i = 0; i < 5; i++) {
    desenharPena(escultor, {
      x: 13 + i * 4,
      y: 18 + Math.sin((i / 4) * Math.PI) * 2,
      angulo: 0.3 - i * 0.12,
      material: i % 2 === 0 ? 'plumagemClara' : 'plumagem',
      tamanho: 0.85,
    });
  }
}

/** "corDosOlhos" nula apaga a lente: é o que acontece quando ele morre. */
function desenharMascara(escultor, corDosOlhos) {
  escultor.haste('couro', [16, 12], [29, 11], 2); // correia
  // Bico: metade de cima clara, metade de baixo na sombra
  escultor.peca(
    'osso',
    [
      [30, 16],
      [38, 17],
      [48, 23],
      [37, 21],
      [31, 21],
    ],
    -1,
  );
  escultor.peca(
    'osso',
    [
      [26, 8],
      [32, 6],
      [37, 10],
      [42, 15],
      [48, 23],
      [38, 18],
      [31, 19],
      [26, 18],
    ],
    0.2,
  );
  escultor.linha('#66553f', [35, 14], [44, 19]); // costura do bico
  for (const [x, y] of [
    [36, 13],
    [39, 15],
    [42, 17],
  ])
    escultor.detalhe('#33292a', x, y, 1, 2);

  escultor.disco('ouro', 30.5, 12.5, 4);
  escultor.disco('couro', 30.5, 12.5, 2.9, -2);
  if (!corDosOlhos) return;
  escultor.detalhe(corDosOlhos, 29, 11, 3, 3);
  escultor.detalhe('#fff3c4', 29, 11);
  escultor.marcar('olhos', 30, 13);
}

function desenharBraco(escultor, { inclinacao, descer, mao }) {
  // O ombro acompanha a inclinação do tronco; a mão é a pose que manda.
  const ombro = [22 + inclinacao * 0.6, 25 + descer];
  const cotovelo = calcularDobra(ombro, mao, 7, -1);
  escultor.haste('plumagem', ombro, cotovelo, 6, 0.6);
  escultor.haste('panoOcre', cotovelo, mao, 4.4);
  escultor.disco('couro', mao[0], mao[1], 2.6, 0.5);
}

/* ==================== MORTE ==================== */

/** O corpo murcha, as penas voam e descem balançando, e a máscara cai. */
function desenharMorte(escultor, queda) {
  const murcha = Math.min(1, queda * 1.7) ** 2;
  escultor.achatar({ chao: CHAO, centro: 22, parte: murcha }, () => {
    desenharPernas(escultor, POSE_PADRAO);
    desenharAljava(escultor);
    desenharTunica(escultor, 0);
    desenharCapaDePenas(escultor, 0, murcha);
    desenharCapuz(escultor);
  });

  // Besta: cai à frente dele
  const besta = cairComQuique(queda * 1.2);
  escultor.mover(
    { x: misturar(30, 42, besta), y: misturar(34, 49, besta), angulo: misturar(0, 0.12, besta) },
    () => {
      escultor.haste('madeira', [-9, 0], [9, 0], 3);
      escultor.haste('aco', [6, -7], [8, 2], 2.2);
    },
  );

  // Máscara: gira uma vez e para com o bico no chão
  const mascara = cairComQuique((queda - 0.1) / 0.9);
  const olhos = queda < 0.35 ? FOGO_DOS_OLHOS : null;
  escultor.mover({ x: -6 * mascara, y: 29 * mascara, angulo: 0.2 * mascara, pivo: [32, 14] }, () =>
    desenharMascara(escultor, olhos),
  );

  desenharPenasVoando(escultor, queda);
}

/** Cada pena sobe com força, perde velocidade e desce balançando. */
function desenharPenasVoando(escultor, queda) {
  const QUANTIDADE = 13;
  if (queda < 0.12) return; // o corpo ainda está inteiro
  for (let i = 0; i < QUANTIDADE; i++) {
    const sorteio = sortearPorPixel(i, 7);
    const lado = (i / (QUANTIDADE - 1) - 0.5) * 2; // de -1 (esquerda) a 1 (direita)
    const altura = 14 + sorteio * 16;
    const subida = Math.sin(Math.min(1, queda * 1.05) * Math.PI) * altura;
    const x = 22 + lado * 26 * Math.sqrt(queda) + Math.sin(queda * 9 + i) * 2;
    const y = misturar(30, 47 + sorteio * 3, queda) - subida;
    const angulo = Math.sin(queda * 8 + i * 1.3) * 1.2 + lado;
    const material = i % 2 === 0 ? 'plumagemClara' : 'plumagem';
    escultor.mover({ x, y, angulo }, () => {
      escultor.haste(material, [-3 - sorteio, 0], [3, 0], 2, 0.6);
      escultor.linha('#82a5aa', [3, 0], [5, 0]); // ponta fina da pena
    });
  }
}

/* ==================== ANIMAÇÕES ==================== */

export const ANIMACOES_DO_BESTEIRO = {
  parado: criarCiclo(6, (fase) => {
    const respiro = Math.sin(fase * Math.PI * 2);
    return { descer: respiro > 0.3 ? 1 : 0, inclinacao: respiro * 0.7, onda: fase };
  }),
  andar: criarCiclo(8, (fase) => ({
    fase,
    descer: Math.cos(fase * Math.PI * 4) > 0 ? 1 : 0,
    inclinacao: 2,
    onda: fase,
  })),
  /** Firma os pés e se debruça sobre a mira. */
  preparar: criarSequencia(4, (parte) => ({
    inclinacao: misturar(-2, 5, parte),
    descer: misturar(0, 2, parte),
    afastarPes: misturar(0, 3, parte),
    onda: parte * 0.3,
    ericar: parte * 0.4,
    mao: [25, misturar(34, 33, parte)],
  })),
  /** O coice joga o corpo para trás. */
  disparar: [
    { inclinacao: -7, afastarPes: 3, ericar: 1, mao: [21, 33] },
    { inclinacao: -4, afastarPes: 2, ericar: 0.5, mao: [23, 33] },
  ],
  /** Curvado sobre a besta, puxando a corda aos trancos. */
  recarregar: criarCiclo(4, (fase) => ({
    inclinacao: 5 - Math.sin(fase * Math.PI) * 5,
    descer: fase < 0.5 ? 3 : 2,
    afastarPes: 2,
    onda: fase,
    mao: [27, misturar(37, 32, Math.sin(fase * Math.PI))],
  })),
  trancoParaTras: [
    { inclinacao: -8, descer: 1, afastarPes: 1, ericar: 0.8, mao: [22, 33] },
    { inclinacao: -4, afastarPes: 1, ericar: 0.4, mao: [24, 34] },
  ],
  trancoParaFrente: [
    { inclinacao: 8, descer: 2, afastarPes: 1, ericar: 0.8, mao: [27, 34] },
    { inclinacao: 4, descer: 1, afastarPes: 1, ericar: 0.4, mao: [26, 34] },
  ],
  morrer: criarSequencia(14, (queda) => ({ queda })),
};
