/**
 * SPRITES: transforma os desenhos em imagens, uma única vez, quando o jogo abre.
 *
 * Existem dois tipos de personagem:
 *  - SIMPLES: as classes do jogador (personagens.js). Uma função que recebe o
 *    "passo" e só anima as pernas.
 *  - ESCULPIDOS: os inimigos, nas pastas comuns/ e avancados/. Uma função que
 *    recebe uma "pose" e uma lista de animações: andar, atacar, morrer etc.
 *
 * Todos olham para a direita; o jogo espelha. Para usar um desenho seu no
 * futuro, troque a função por uma imagem do mesmo tamanho.
 *
 * Medidas em pixels de arte: 48 de largura, 54 de altura, pés em y = 51.
 */

import {
  ANIMACOES_DO_CARNEIRO,
  CORPO_DO_CARNEIRO,
  desenharCarneiro,
} from './avancados/carneiro.js';
import {
  ANIMACOES_DO_CARRASCO,
  CORPO_DO_CARRASCO,
  desenharCarrasco,
} from './avancados/carrasco.js';
import {
  ANIMACOES_DO_COVEIRO,
  CORPO_DO_COVEIRO,
  PA,
  desenharCoveiro,
} from './avancados/coveiro.js';
import {
  ANIMACOES_DO_GUARDIAO,
  CORPO_DO_GUARDIAO,
  ESCUDO,
  QUADRO_DO_ESCUDO,
  desenharGuardiao,
} from './avancados/guardiao.js';
import {
  ANIMACOES_DO_INCENSARIO,
  CORPO_DO_INCENSARIO,
  desenharIncensario,
} from './avancados/incensario.js';
import { ANIMACOES_DO_VULTO, CORPO_DO_VULTO, desenharVulto } from './avancados/vulto.js';
import { ANIMACOES_DO_ZUMBI, desenharZumbi } from './avancados/zumbi.js';
import { ARMAS_DOS_COMUNS } from './comuns/armasDosComuns.js';
import { ANIMACOES_DO_BESTEIRO, desenharBesteiro } from './comuns/besteiro.js';
import { ANIMACOES_DO_LANCEIRO, desenharLanceiro } from './comuns/lanceiro.js';
import { ANIMACOES_DO_PENITENTE, desenharPenitente } from './comuns/penitente.js';
import { Escultor } from './escultor.js';
import { DESENHOS_DAS_ARMAS, DESENHOS_DAS_CLASSES, DESENHOS_DOS_MEMBROS } from './personagens.js';
import { DENSIDADE, criarCanvas, finalizarArte, pintar, tracarArcoGotico } from './pincel.js';

const LARGURA = 48;
const ALTURA = 54;

/** Posição das pernas em cada quadro da caminhada. */
const PASSOS = [0, 1, 0, -1];

const DESENHOS_ESCULPIDOS = {
  penitente: { desenhar: desenharPenitente, animacoes: ANIMACOES_DO_PENITENTE },
  lanceiro: { desenhar: desenharLanceiro, animacoes: ANIMACOES_DO_LANCEIRO },
  besteiro: { desenhar: desenharBesteiro, animacoes: ANIMACOES_DO_BESTEIRO },
  coveiro: { desenhar: desenharCoveiro, animacoes: ANIMACOES_DO_COVEIRO, corpo: CORPO_DO_COVEIRO },
  zumbi: { desenhar: desenharZumbi, animacoes: ANIMACOES_DO_ZUMBI },
  guardiao: {
    desenhar: desenharGuardiao,
    animacoes: ANIMACOES_DO_GUARDIAO,
    corpo: CORPO_DO_GUARDIAO,
  },
  carrasco: {
    desenhar: desenharCarrasco,
    animacoes: ANIMACOES_DO_CARRASCO,
    corpo: CORPO_DO_CARRASCO,
  },
  vulto: { desenhar: desenharVulto, animacoes: ANIMACOES_DO_VULTO, corpo: CORPO_DO_VULTO },
  incensario: {
    desenhar: desenharIncensario,
    animacoes: ANIMACOES_DO_INCENSARIO,
    corpo: CORPO_DO_INCENSARIO,
  },
  // O Carneiro do Sino, que substituiu o antigo Sineiro
  sineiro: {
    desenhar: desenharCarneiro,
    animacoes: ANIMACOES_DO_CARNEIRO,
    corpo: CORPO_DO_CARNEIRO,
  },
};

/**
 * Os esculpidos usam um canvas maior que o corpo: sobra espaço para a lâmina
 * erguida e para a capa ao vento. "margem" é essa sobra, de cada lado, e
 * "margemDeCima" (opcional) é a que fica acima da cabeça.
 */
const CORPO_PADRAO = { largura: LARGURA, altura: ALTURA, margem: 16 };
const MARGEM_DE_CIMA = 18;

function calcularCanvas({ largura, altura, margem, margemDeCima = MARGEM_DE_CIMA, corDoContorno }) {
  return {
    largura: largura + margem * 2,
    altura: altura + margemDeCima,
    origem: { x: margem, y: margemDeCima }, // o canto do corpo
    corDoContorno,
  };
}

/* ==================== ARMAS ==================== */

/** Desenhadas apontando para a direita; "cabo" é o ponto em que giram. */
export const ARMAS = {
  ...criarArmas(DESENHOS_DAS_ARMAS),
  ...criarArmas(DESENHOS_DOS_MEMBROS),
  ...criarArmasEsculpidas({ ...ARMAS_DOS_COMUNS, coveiro: PA, guardiao: ESCUDO }),
};

function criarArmas(desenhos) {
  return Object.fromEntries(
    Object.entries(desenhos).map(([nome, { largura, altura, cabo, desenhar }]) => [
      nome,
      criarArma(largura, altura, cabo, desenhar),
    ]),
  );
}

/**
 * Armas feitas com o Escultor. "quadros" são as variações; "imagem" é a primeira.
 * "apoio" (opcional) leva o ponto em que ela gira para longe do centro do corpo,
 * em unidades da arena. "poses" (opcional) são ângulos usados pela animação e
 * pelo retrato do manual.
 */
function criarArmasEsculpidas(armas) {
  return Object.fromEntries(
    Object.entries(armas).map(([nome, arma]) => {
      const { largura, altura, cabo, apoio, poses, quadros, desenhar } = arma;
      const imagens = quadros.map((opcoes) => {
        const escultor = new Escultor({ largura, altura, origem: { x: 0, y: 0 } });
        desenhar(escultor, opcoes);
        return escultor.finalizar();
      });
      return [nome, { imagem: imagens[0], quadros: imagens, cabo, apoio, poses }];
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

function criarQuadros(desenhar, { largura, altura }) {
  return PASSOS.map((passo) => {
    const canvas = criarCanvas(largura, altura);
    desenhar(canvas.getContext('2d'), passo);
    return finalizarArte(canvas);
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

function criarSpriteSimples(desenhar) {
  const quadros = criarQuadros(desenhar, { largura: LARGURA, altura: ALTURA });
  return { ...criarVersoes(quadros), alturaDoCorpo: ALTURA };
}

function criarSpriteEsculpido({ desenhar, animacoes, corpo = CORPO_PADRAO }) {
  const medidas = calcularCanvas(corpo);
  const prontas = Object.fromEntries(
    Object.entries(animacoes).map(([nome, poses]) => [
      nome,
      criarAnimacao(desenhar, poses, medidas),
    ]),
  );
  // Quem não se importa com animação (menu e manual) usa os quadros de parado.
  const { altura: alturaDoCorpo, meiaSombra } = corpo;
  return { ...prontas.parado, animacoes: prontas, alturaDoCorpo, meiaSombra };
}

/** "olhos" guarda onde eles ficaram em cada quadro, porque a cabeça se mexe. */
function criarAnimacao(desenhar, poses, medidas) {
  const esculturas = poses.map((pose) => {
    const escultor = new Escultor(medidas);
    desenhar(escultor, pose);
    return { imagem: escultor.finalizar(), olhos: escultor.marcas.olhos ?? null };
  });
  return {
    ...criarVersoes(esculturas.map(({ imagem }) => imagem)),
    olhos: esculturas.map(({ olhos }) => olhos),
  };
}

/**
 * Todos têm SPRITES.mage.normal[0], [1], [2], [3]. Os inimigos têm também
 * SPRITES.penitente.animacoes.andar.normal[0], e assim por diante.
 */
export const SPRITES = {
  ...Object.fromEntries(
    Object.entries(DESENHOS_DAS_CLASSES).map(([nome, desenhar]) => [
      nome,
      criarSpriteSimples(desenhar),
    ]),
  ),
  ...Object.fromEntries(
    Object.entries(DESENHOS_ESCULPIDOS).map(([nome, desenho]) => [
      nome,
      criarSpriteEsculpido(desenho),
    ]),
  ),
};

/**
 * Personagem com a arma na mão, em um nicho de pedra, para as cartas de classe e
 * de trilha. Sem "trilha", mostra a arma inicial da classe.
 */
export function criarRetrato(id, trilha) {
  const idDaArma = trilha?.idDaArma ?? id;
  const POSES = {
    classic: { x: 40, y: 50, angulo: -0.25 },
    metralhadora: { x: 36, y: 55, angulo: -0.12 },
    doze: { x: 38, y: 54, angulo: -0.3 },
    berserk: { x: 44, y: 56, angulo: -1.15 },
    martialArtist: { x: 42, y: 51, angulo: -0.15 },
    mage: { x: 48, y: 54, angulo: -1.4 },
    archer: { x: 43, y: 50, angulo: 0 },
  };
  const pose = POSES[idDaArma];
  const { imagem, cabo } = ARMAS[idDaArma] ?? ARMAS.punho;
  const canvas = criarCanvas(88, 84);
  const contexto = canvas.getContext('2d');
  contexto.imageSmoothingEnabled = false;
  desenharNicho(contexto, canvas.width, canvas.height);
  contexto.drawImage(SPRITES[id].normal[0], 14, 30);
  if (trilha?.ataque.temSegundaPistola) {
    desenharArmaDoRetrato(contexto, imagem, cabo, { x: 26, y: 62, angulo: 0.12 });
  }
  desenharArmaDoRetrato(contexto, imagem, cabo, pose);
  return canvas;
}

function desenharArmaDoRetrato(contexto, imagem, cabo, { x, y, angulo }) {
  contexto.save();
  contexto.translate(x, y);
  contexto.rotate(angulo);
  contexto.drawImage(imagem, -cabo.x, -cabo.y);
  contexto.restore();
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
function recortarCorpo(sprite, corpo, folga) {
  const { largura, altura, margem, margemDeCima = MARGEM_DE_CIMA } = corpo;
  const { atras, frente, acima = 0 } = folga;
  const canvas = criarCanvas(atras + largura + frente, altura + acima);
  canvas.getContext('2d').drawImage(sprite, atras - margem, acima - margemDeCima);
  return canvas;
}

/** Quanto cada um passa do corpo: o facão, a capa, o braço, a pá, o escudo. */
const FOLGAS_NO_RETRATO = {
  coveiro: { atras: 10, frente: 6 },
  zumbi: { atras: -8, frente: 5 }, // divide o espaço com o Coveiro, então fica sem sobra
  guardiao: { atras: 0, frente: 18, acima: 24 },
  carrasco: { atras: 14, frente: 2 },
  vulto: { atras: 14, frente: 10, acima: 8 },
  incensario: { atras: -4, frente: 16, acima: 10 },
  sineiro: { atras: 2, frente: 2, acima: 5 }, // os chifres passam do topo do corpo
};
const FOLGA_PADRAO = { atras: 5, frente: 5 };

/**
 * Desenho do inimigo para o manual. Coveiro e Guardião aparecem com a pá e com o
 * escudo, que fazem parte do visual deles.
 */
export function criarRetratoDoInimigo(tipo) {
  const esculpido = DESENHOS_ESCULPIDOS[tipo];
  if (!esculpido) return SPRITES[tipo].normal[0];

  const { corpo = CORPO_PADRAO } = esculpido;
  const folga = FOLGAS_NO_RETRATO[tipo] ?? FOLGA_PADRAO;
  const canvas = recortarCorpo(SPRITES[tipo].normal[0], corpo, folga);
  if (tipo === 'coveiro') apoiarPaNoOmbro(canvas, corpo, folga);
  if (tipo === 'guardiao') apoiarEscudoNoChao(canvas, corpo, folga);
  return canvas;
}

function apoiarPaNoOmbro(canvas, corpo, folga) {
  // Mesma posição usada no jogo: 10 unidades acima da base do sprite.
  const { imagem, cabo, apoio, poses } = ARMAS.coveiro;
  const contexto = canvas.getContext('2d');
  contexto.imageSmoothingEnabled = false;
  contexto.translate(
    folga.atras + corpo.largura / 2 + apoio.x * DENSIDADE,
    corpo.altura + (apoio.y - 10) * DENSIDADE,
  );
  contexto.rotate(poses.noOmbro);
  contexto.scale(1, -1); // apontando para trás, como em desenharArma
  contexto.drawImage(imagem, -cabo.x, -cabo.y);
}

function apoiarEscudoNoChao(canvas, corpo, folga) {
  const { quadros, cabo } = ARMAS.guardiao;
  const imagem = quadros[QUADRO_DO_ESCUDO.DE_LADO];
  const x = folga.atras + corpo.largura - 2;
  canvas.getContext('2d').drawImage(imagem, x - cabo.x, canvas.height - 2 - cabo.y);
}
