/**
 * SPRITES: transforma os desenhos em imagens, uma única vez, quando o jogo abre.
 *
 * Existem dois tipos de personagem:
 *  - SIMPLES: as classes do jogador (personagens.js) e os inimigos avançados
 *    (inimigosAvancados.js). Uma função que recebe o "passo" e só anima as pernas.
 *  - ESCULPIDOS: Penitente, Lanceiro e Besteiro (pasta comuns/). Uma função que
 *    recebe uma "pose" e uma lista de animações: andar, atacar, morrer etc.
 *
 * Todos olham para a direita; o jogo espelha. Para usar um desenho seu no
 * futuro, troque a função por uma imagem do mesmo tamanho.
 *
 * Medidas em pixels de arte: 48 de largura, 54 de altura, pés em y = 51.
 */

import { ARMAS_DOS_COMUNS } from './comuns/armasDosComuns.js';
import { ANIMACOES_DO_BESTEIRO, desenharBesteiro } from './comuns/besteiro.js';
import { ANIMACOES_DO_LANCEIRO, desenharLanceiro } from './comuns/lanceiro.js';
import { ANIMACOES_DO_PENITENTE, desenharPenitente } from './comuns/penitente.js';
import { Escultor } from './escultor.js';
import {
  ARMAS_DOS_AVANCADOS,
  CONTORNOS_DOS_AVANCADOS,
  DESENHOS_DOS_AVANCADOS,
  OLHOS_DOS_AVANCADOS,
  TAMANHOS_DOS_AVANCADOS,
} from './inimigosAvancados.js';
import { DESENHOS_DAS_ARMAS, DESENHOS_DAS_CLASSES, DESENHOS_DOS_MEMBROS } from './personagens.js';
import { DENSIDADE, criarCanvas, finalizarArte, pintar, tracarArcoGotico } from './pincel.js';

const LARGURA = 48;
const ALTURA = 54;

/** Posição das pernas em cada quadro da caminhada. */
const PASSOS = [0, 1, 0, -1];

const DESENHOS_SIMPLES = { ...DESENHOS_DAS_CLASSES, ...DESENHOS_DOS_AVANCADOS };

const DESENHOS_ESCULPIDOS = {
  penitente: { desenhar: desenharPenitente, animacoes: ANIMACOES_DO_PENITENTE },
  lanceiro: { desenhar: desenharLanceiro, animacoes: ANIMACOES_DO_LANCEIRO },
  besteiro: { desenhar: desenharBesteiro, animacoes: ANIMACOES_DO_BESTEIRO },
};

/**
 * Os esculpidos usam um canvas maior que o corpo: sobra espaço para a lâmina
 * erguida e para a capa ao vento. A origem é o canto do corpo de 48 x 54.
 */
const CANVAS_DOS_ESCULPIDOS = { largura: 80, altura: 72, origem: { x: 16, y: 18 } };

/* ==================== ARMAS ==================== */

/** Desenhadas apontando para a direita; "cabo" é o ponto em que giram. */
export const ARMAS = {
  ...criarArmas(DESENHOS_DAS_ARMAS),
  ...criarArmas(DESENHOS_DOS_MEMBROS),
  ...criarArmas(ARMAS_DOS_AVANCADOS),
  ...criarArmasEsculpidas(ARMAS_DOS_COMUNS),
};

function criarArmas(desenhos) {
  return Object.fromEntries(
    Object.entries(desenhos).map(([nome, { largura, altura, cabo, apoio, poses, desenhar }]) => [
      nome,
      { ...criarArma(largura, altura, cabo, desenhar), apoio, poses },
    ]),
  );
}

/** Armas feitas com o Escultor. "quadros" são as variações; "imagem" é a primeira. */
function criarArmasEsculpidas(armas) {
  return Object.fromEntries(
    Object.entries(armas).map(([nome, { largura, altura, cabo, quadros, desenhar }]) => {
      const imagens = quadros.map((opcoes) => {
        const escultor = new Escultor({ largura, altura, origem: { x: 0, y: 0 } });
        desenhar(escultor, opcoes);
        return escultor.finalizar();
      });
      return [nome, { imagem: imagens[0], quadros: imagens, cabo }];
    }),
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

/** As três cores em que todo quadro existe: comum, veterano e o clarão do dano. */
function criarVersoes(quadros) {
  return {
    normal: quadros,
    veterano: quadros.map((quadro) => tingir(quadro, 'rgb(150 60 200 / 28%)')),
    atingido: quadros.map((quadro) => tingir(quadro, 'rgb(255 246 220 / 88%)')),
  };
}

function criarSpriteSimples(nome, desenhar) {
  const tamanho = TAMANHOS_DOS_AVANCADOS[nome] ?? { largura: LARGURA, altura: ALTURA };
  const quadros = criarQuadros(desenhar, tamanho, CONTORNOS_DOS_AVANCADOS[nome]);
  return { ...criarVersoes(quadros), alturaDoCorpo: tamanho.altura };
}

function criarSpriteEsculpido({ desenhar, animacoes }) {
  const prontas = Object.fromEntries(
    Object.entries(animacoes).map(([nome, poses]) => [nome, criarAnimacao(desenhar, poses)]),
  );
  // Quem não se importa com animação (menu e manual) usa os quadros de parado.
  return { ...prontas.parado, animacoes: prontas, alturaDoCorpo: ALTURA };
}

/** "olhos" guarda onde eles ficaram em cada quadro, porque a cabeça se mexe. */
function criarAnimacao(desenhar, poses) {
  const esculturas = poses.map((pose) => {
    const escultor = new Escultor(CANVAS_DOS_ESCULPIDOS);
    desenhar(escultor, pose);
    return { imagem: escultor.finalizar(), olhos: escultor.marcas.olhos ?? null };
  });
  return {
    ...criarVersoes(esculturas.map(({ imagem }) => imagem)),
    olhos: esculturas.map(({ olhos }) => olhos),
  };
}

/**
 * Todos têm SPRITES.vulto.normal[0], [1], [2], [3]. Os esculpidos têm também
 * SPRITES.penitente.animacoes.andar.normal[0], e assim por diante.
 */
export const SPRITES = {
  ...Object.fromEntries(
    Object.entries(DESENHOS_SIMPLES).map(([nome, desenhar]) => [
      nome,
      criarSpriteSimples(nome, desenhar),
    ]),
  ),
  ...Object.fromEntries(
    Object.entries(DESENHOS_ESCULPIDOS).map(([nome, desenho]) => [
      nome,
      criarSpriteEsculpido(desenho),
    ]),
  ),
};

/** Onde fica o brilho dos olhos, a partir do canto do sprite. */
export const OLHOS = {
  ...OLHOS_DOS_AVANCADOS,
  penitente: SPRITES.penitente.olhos[0],
  lanceiro: SPRITES.lanceiro.olhos[0],
  besteiro: SPRITES.besteiro.olhos[0],
};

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

/** Tira o espaço vazio que os esculpidos têm em volta, para não encolherem no manual. */
function recortarCorpo(sprite) {
  const { origem } = CANVAS_DOS_ESCULPIDOS;
  const FOLGA = 5; // o facão, a capa e o bico passam um pouco dos lados do corpo
  const canvas = criarCanvas(LARGURA + FOLGA * 2, ALTURA);
  canvas.getContext('2d').drawImage(sprite, FOLGA - origem.x, -origem.y);
  return canvas;
}

/**
 * Desenho do inimigo para o manual. Só o Coveiro aparece com a arma, porque a
 * pá e o braço que a segura fazem parte do visual dele.
 */
export function criarRetratoDoInimigo(tipo) {
  if (DESENHOS_ESCULPIDOS[tipo]) return recortarCorpo(SPRITES[tipo].normal[0]);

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
