/**
 * SPRITES: inimigos comuns, armas e a montagem de todos os personagens.
 * As classes do jogador são desenhadas em personagens.js, e os inimigos da
 * rodada 6 em diante, em inimigosAvancados.js.
 *
 * Cada personagem é uma função que empilha formas, do fundo para a frente:
 * capa, pernas, corpo, cabeça. Todos olham para a direita; o jogo espelha.
 * Para usar um desenho seu no futuro, troque a função por uma imagem do
 * mesmo tamanho.
 *
 * Medidas em pixels de arte: 48 de largura, 54 de altura, pés em y = 51.
 */

import {
  ARMAS_DOS_AVANCADOS,
  CONTORNOS_DOS_AVANCADOS,
  DESENHOS_DOS_AVANCADOS,
  OLHOS_DOS_AVANCADOS,
  TAMANHOS_DOS_AVANCADOS,
} from './inimigosAvancados.js';
import { DESENHOS_DAS_ARMAS, DESENHOS_DAS_CLASSES, DESENHOS_DOS_MEMBROS } from './personagens.js';
import {
  DENSIDADE,
  circulo,
  criarCanvas,
  finalizarArte,
  formar,
  pintar,
  tracarArcoGotico,
} from './pincel.js';

const LARGURA = 48;
const ALTURA = 54;

/** Posição das pernas em cada quadro da caminhada. */
const PASSOS = [0, 1, 0, -1];

const DESENHOS = {
  ...DESENHOS_DAS_CLASSES,
  penitente: desenharPenitente,
  lanceiro: desenharLanceiro,
  besteiro: desenharBesteiro,
  ...DESENHOS_DOS_AVANCADOS,
};

/** Onde fica o brilho dos olhos, a partir do canto do sprite. */
export const OLHOS = {
  penitente: { x: 33, y: 15 },
  lanceiro: { x: 29, y: 14 },
  besteiro: { x: 30, y: 13 },
  ...OLHOS_DOS_AVANCADOS,
};

/* ==================== PERSONAGENS ==================== */

/** Morto curvado, em farrapos, com correntes e uma espada quebrada. */
function desenharPenitente(contexto, passo) {
  const pele = '#a89b78';
  const pano = '#5d4a43';
  const panoEscuro = '#3b2f30';

  // Pernas de osso
  formar(contexto, pele, [
    [19, 40],
    [22, 40],
    [20 + passo * 4, 51],
    [16 + passo * 4, 51],
  ]);
  formar(contexto, pele, [
    [26, 40],
    [29, 40],
    [30 - passo * 4, 51],
    [26 - passo * 4, 51],
  ]);

  // Manto rasgado, com a barra balançando
  formar(contexto, panoEscuro, [
    [13, 21],
    [24, 14],
    [33, 20],
    [33, 34],
    [32, 45 + passo],
    [28, 39],
    [25, 47],
    [21, 40],
    [17, 47 - passo],
    [15, 40],
    [9, 44],
    [10, 30],
  ]);
  formar(contexto, pano, [
    [14, 21],
    [24, 15],
    [28, 21],
    [25, 33],
    [22, 41],
    [19, 35],
    [15, 41],
    [12, 32],
  ]);
  formar(contexto, '#79635a', [
    [16, 21],
    [22, 17],
    [19, 31],
    [16, 35],
  ]);

  // Costelas à mostra
  formar(contexto, pele, [
    [26, 23],
    [33, 23],
    [32, 34],
    [27, 35],
  ]);
  for (const y of [25, 28, 31]) pintar(contexto, panoEscuro, 27, y, 6, 1);

  // Corrente
  for (let i = 0; i < 6; i++) pintar(contexto, '#8c8b92', 15 + i * 3, 25 + (i % 2) + i, 2, 2);

  // Capuz e rosto de caveira
  formar(contexto, pano, [
    [19, 21],
    [20, 10],
    [27, 4],
    [35, 7],
    [36, 13],
    [30, 23],
  ]);
  formar(contexto, '#79635a', [
    [21, 11],
    [27, 5],
    [33, 7],
    [26, 10],
    [24, 17],
  ]);
  formar(contexto, '#1a1517', [
    [26, 10],
    [35, 8],
    [38, 15],
    [35, 23],
    [28, 21],
  ]);
  formar(contexto, '#cbbf97', [
    [28, 11],
    [35, 10],
    [37, 15],
    [35, 18],
    [35, 22],
    [30, 21],
    [28, 17],
  ]);
  pintar(contexto, '#1a1517', 29, 13, 3, 4);
  pintar(contexto, '#1a1517', 33, 13, 3, 4);
  pintar(contexto, '#ffb45e', 30, 14, 1, 2);
  pintar(contexto, '#ffb45e', 34, 14, 1, 2);
  for (const x of [31, 33]) pintar(contexto, '#4d4438', x, 19, 1, 3);

  // Braço e espada quebrada
  formar(contexto, '#8d8a86', [
    [37, 34],
    [42, 16],
    [44, 19],
    [46, 17],
    [41, 35],
  ]);
  pintar(contexto, '#7c4c30', 34, 34, 9, 2);
  formar(contexto, pele, [
    [22, 26],
    [26, 24],
    [38, 35],
    [35, 38],
  ]);
}

/** Cavaleiro caído: elmo com chifres, capa vermelha rasgada e escudo. */
function desenharLanceiro(contexto, passo) {
  const aco = '#6f7f8c';
  const acoClaro = '#9fb0ba';
  const acoEscuro = '#434e5b';
  const vermelho = '#8a2832';

  formar(contexto, '#571c27', [
    [17, 20],
    [27, 20],
    [24, 38],
    [18, 47 - passo],
    [15, 41],
    [10, 49 + passo],
    [8, 42],
    [3, 45],
    [7, 30],
  ]);

  // Pernas com armadura
  formar(contexto, acoEscuro, [
    [18, 37],
    [24, 37],
    [23 + passo * 3, 51],
    [16 + passo * 3, 51],
  ]);
  formar(contexto, aco, [
    [26, 37],
    [32, 37],
    [34 - passo * 3, 51],
    [27 - passo * 3, 51],
  ]);
  pintar(contexto, acoClaro, 27 - passo, 42, 6, 3);

  // Peitoral e saia de pano
  formar(contexto, aco, [
    [16, 20],
    [34, 20],
    [35, 31],
    [32, 38],
    [18, 38],
  ]);
  formar(contexto, acoClaro, [
    [25, 21],
    [33, 21],
    [33, 29],
    [27, 32],
  ]);
  formar(contexto, vermelho, [
    [20, 31],
    [32, 31],
    [33, 45 + passo],
    [29, 42],
    [26, 48],
    [23, 42],
    [19, 45 - passo],
  ]);
  pintar(contexto, '#c39a50', 18, 31, 15, 2);
  pintar(contexto, '#c39a50', 25, 34, 2, 8);

  // Ombreiras com ponta
  circulo(contexto, acoClaro, 35, 22, 5);
  formar(contexto, acoClaro, [
    [34, 18],
    [41, 14],
    [39, 23],
  ]);

  // Escudo no braço de trás
  formar(contexto, acoEscuro, [
    [7, 22],
    [20, 22],
    [20, 33],
    [14, 43],
    [7, 34],
  ]);
  formar(contexto, vermelho, [
    [9, 24],
    [18, 24],
    [18, 32],
    [14, 40],
    [9, 33],
  ]);
  pintar(contexto, '#c39a50', 13, 24, 2, 14);
  pintar(contexto, '#c39a50', 9, 28, 9, 2);

  // Elmo, chifres e olhos
  formar(contexto, '#c9bd98', [
    [19, 10],
    [12, 8],
    [8, 1],
    [15, 4],
    [21, 5],
  ]);
  formar(contexto, '#c9bd98', [
    [30, 6],
    [36, 5],
    [41, 0],
    [39, 8],
    [32, 11],
  ]);
  formar(contexto, aco, [
    [18, 9],
    [23, 3],
    [30, 3],
    [34, 9],
    [34, 19],
    [28, 23],
    [19, 21],
  ]);
  formar(contexto, acoClaro, [
    [24, 4],
    [29, 4],
    [30, 21],
    [27, 22],
  ]);
  pintar(contexto, '#120f14', 24, 13, 10, 3);
  pintar(contexto, '#ff7a4a', 27, 14, 2, 1);
  pintar(contexto, '#ff7a4a', 31, 14, 2, 1);
  for (const x of [26, 31]) pintar(contexto, acoEscuro, x, 18, 1, 3);
}

/** Caçador com máscara de corvo, capa de penas e aljava. */
function desenharBesteiro(contexto, passo) {
  const pena = '#33454b';
  const penaClara = '#54707a';
  const tunica = '#7a6432';

  // Aljava
  formar(contexto, '#5d3d2a', [
    [9, 14],
    [15, 11],
    [20, 30],
    [14, 32],
  ]);
  for (const x of [8, 11, 14]) pintar(contexto, '#d9cfae', x, 7, 2, 6);

  pintar(contexto, '#2a2226', 20 + passo * 3, 44, 5, 7);
  pintar(contexto, '#2a2226', 27 - passo * 3, 44, 5, 7);

  // Túnica
  formar(contexto, tunica, [
    [19, 21],
    [31, 21],
    [34, 46],
    [29, 43],
    [26, 48],
    [22, 43],
    [17, 46],
  ]);
  formar(contexto, '#97803f', [
    [25, 21],
    [30, 21],
    [32, 41],
    [28, 41],
  ]);
  pintar(contexto, '#3d2a20', 19, 32, 14, 3);
  pintar(contexto, '#c39a50', 26, 32, 3, 3);

  // Capa: fileiras de penas sobrepostas
  formar(contexto, pena, [
    [14, 19],
    [25, 18],
    [23, 34],
    [21, 46 + passo],
    [15, 48 - passo],
    [8, 43],
    [10, 28],
  ]);
  for (let fileira = 0; fileira < 4; fileira++) {
    for (let i = 0; i < 3; i++) {
      const x = 11 + i * 4 + (fileira % 2) * 2;
      const y = 22 + fileira * 6;
      formar(contexto, i === 2 ? penaClara : '#43595f', [
        [x, y],
        [x + 4, y],
        [x + 1, y + 7],
      ]);
    }
  }

  // Capuz e máscara com bico
  formar(contexto, pena, [
    [15, 20],
    [17, 8],
    [24, 2],
    [31, 5],
    [32, 19],
    [24, 24],
  ]);
  formar(contexto, penaClara, [
    [18, 9],
    [24, 3],
    [29, 5],
    [23, 8],
    [20, 16],
  ]);
  formar(contexto, '#d8ccaa', [
    [26, 8],
    [32, 8],
    [37, 13],
    [46, 21],
    [35, 19],
    [31, 21],
    [26, 18],
  ]);
  formar(contexto, '#a39672', [
    [33, 16],
    [46, 21],
    [34, 19],
    [30, 20],
  ]);
  circulo(contexto, '#2a2226', 30.5, 13.5, 3.4);
  pintar(contexto, '#ffd76a', 29, 12, 3, 3);
}

/* ==================== ARMAS ==================== */

/** Desenhadas apontando para a direita; "cabo" é o ponto em que giram. */
export const ARMAS = {
  ...criarArmas(DESENHOS_DAS_ARMAS),
  ...criarArmas(DESENHOS_DOS_MEMBROS),
  ...criarArmas(ARMAS_DOS_AVANCADOS),
  lanceiro: criarArma(62, 12, { x: 20, y: 6 }, (contexto) => {
    pintar(contexto, '#6d4a30', 2, 5, 46, 3);
    formar(contexto, '#8a2832', [
      [40, 6],
      [46, 6],
      [43, 11],
      [38, 10],
    ]);
    formar(contexto, '#c3ccd0', [
      [46, 6],
      [49, 2],
      [60, 6],
      [49, 10],
    ]);
  }),
  besteiro: criarArma(32, 30, { x: 6, y: 15 }, (contexto) => {
    pintar(contexto, '#7a5233', 3, 13, 24, 4);
    formar(contexto, '#8f9aa2', [
      [20, 15],
      [23, 5],
      [18, 1],
      [26, 4],
      [27, 15],
      [26, 26],
      [18, 28],
      [23, 25],
    ]);
    pintar(contexto, '#e3dcc0', 18, 2, 1, 26);
    pintar(contexto, '#ffb45e', 14, 14, 16, 1);
  }),
};

function criarArmas(desenhos) {
  return Object.fromEntries(
    Object.entries(desenhos).map(([nome, { largura, altura, cabo, apoio, poses, desenhar }]) => [
      nome,
      { ...criarArma(largura, altura, cabo, desenhar), apoio, poses },
    ]),
  );
}

function criarArma(largura, altura, cabo, desenhar) {
  const canvas = criarCanvas(largura, altura);
  desenhar(canvas.getContext('2d'));
  return { imagem: finalizarArte(canvas), cabo };
}

/* ==================== MONTAGEM ==================== */

/** Cobre só a parte já desenhada com uma cor (serve para variações). */
function tingir(sprite, cor) {
  const canvas = criarCanvas(sprite.width, sprite.height);
  const contexto = canvas.getContext('2d');
  contexto.drawImage(sprite, 0, 0);
  contexto.globalCompositeOperation = 'source-atop';
  pintar(contexto, cor, 0, 0, sprite.width, sprite.height);
  return canvas;
}

function criarQuadros(desenhar, { largura, altura }, corDoContorno) {
  return PASSOS.map((passo) => {
    const canvas = criarCanvas(largura, altura);
    desenhar(canvas.getContext('2d'), passo);
    return finalizarArte(canvas, corDoContorno);
  });
}

/**
 * Tudo é desenhado uma única vez, quando o jogo abre. Cada versão é uma lista
 * com os quadros da caminhada: SPRITES.lanceiro.normal[0], [1], [2], [3].
 */
export const SPRITES = Object.fromEntries(
  Object.entries(DESENHOS).map(([nome, desenhar]) => {
    const tamanho = TAMANHOS_DOS_AVANCADOS[nome] ?? { largura: LARGURA, altura: ALTURA };
    const normal = criarQuadros(desenhar, tamanho, CONTORNOS_DOS_AVANCADOS[nome]);
    return [
      nome,
      {
        normal,
        veterano: normal.map((quadro) => tingir(quadro, 'rgb(150 60 200 / 28%)')),
        atingido: normal.map((quadro) => tingir(quadro, 'rgb(255 246 220 / 88%)')),
      },
    ];
  }),
);

/** Personagem com a arma na mão, em um nicho de pedra, para as cartas de classe. */
export function criarRetrato(id) {
  const POSES = {
    classic: { x: 40, y: 50, angulo: -0.25 },
    berserk: { x: 44, y: 56, angulo: -1.15 },
    martialArtist: { x: 42, y: 51, angulo: -0.15 },
    mage: { x: 48, y: 54, angulo: -1.4 },
    archer: { x: 43, y: 50, angulo: 0 },
  };
  const pose = POSES[id];
  const { imagem, cabo } = ARMAS[id] ?? ARMAS.punho;
  const canvas = criarCanvas(88, 84);
  const contexto = canvas.getContext('2d');
  contexto.imageSmoothingEnabled = false;
  desenharNicho(contexto, canvas.width, canvas.height);
  contexto.drawImage(SPRITES[id].normal[0], 14, 30);
  contexto.translate(pose.x, pose.y);
  contexto.rotate(pose.angulo);
  contexto.drawImage(imagem, -cabo.x, -cabo.y);
  return canvas;
}

/** Fundo do retrato: arco gótico com luz de vela e um degrau de pedra. */
function desenharNicho(contexto, largura, altura) {
  const centro = largura / 2;
  const chao = altura - 5;

  // Molduras, da maior (pedra clara) para a menor (fundo escuro)
  for (const { cor, recuo } of [
    { cor: '#5b6169', recuo: 0 },
    { cor: '#343943', recuo: 3 },
    { cor: '#1a1720', recuo: 6 },
  ]) {
    contexto.fillStyle = cor;
    tracarArcoGotico(contexto, centro, chao, largura - 4 - recuo * 2, altura - 6 - recuo);
    contexto.fill();
  }

  // Luz que vem de baixo, presa dentro do arco
  contexto.save();
  contexto.clip();
  const luz = contexto.createRadialGradient(centro, chao, 4, centro, chao, 62);
  luz.addColorStop(0, 'rgb(255 176 92 / 60%)');
  luz.addColorStop(1, 'rgb(255 176 92 / 0%)');
  pintar(contexto, luz, 0, 0, largura, altura);
  contexto.restore();

  pintar(contexto, '#5b6169', 1, chao, largura - 2, 2);
  pintar(contexto, '#343943', 1, chao + 2, largura - 2, 3);
}

/**
 * Desenho do inimigo para o manual. Só o Coveiro aparece com a arma, porque a
 * pá e o braço que a segura fazem parte do visual dele.
 */
export function criarRetratoDoInimigo(tipo) {
  const sprite = SPRITES[tipo].normal[0];
  const mostraArma = tipo === 'coveiro';
  // A lâmina passa das costas e a ponta do cabo passa da mão.
  const espaco = mostraArma ? { atras: 10, frente: 6 } : { atras: 0, frente: 0 };
  const canvas = criarCanvas(espaco.atras + sprite.width + espaco.frente, sprite.height);
  const contexto = canvas.getContext('2d');
  contexto.imageSmoothingEnabled = false;
  contexto.translate(espaco.atras, 0);
  contexto.drawImage(sprite, 0, 0);
  if (!mostraArma) return canvas;

  // Mesma posição usada no jogo: 10 unidades acima da base do sprite.
  const { imagem, cabo, apoio, poses } = ARMAS[tipo];
  contexto.translate(
    sprite.width / 2 + apoio.x * DENSIDADE,
    sprite.height + (apoio.y - 10) * DENSIDADE,
  );
  contexto.rotate(poses.noOmbro);
  contexto.scale(1, -1); // apontando para trás, como em desenharArma
  contexto.drawImage(imagem, -cabo.x, -cabo.y);
  return canvas;
}
