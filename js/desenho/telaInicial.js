/**
 * TELA INICIAL: a paisagem animada atrás do menu.
 *
 * Fundo parado (céu, lua, abadia) pintado uma vez + camadas que se movem
 * (névoa, corvos, brasas). Resolução própria de 480x270, para o pixel ficar
 * bem visível.
 */

import { criarNevoa, desenharBrilho, desenharNevoa } from './atmosfera.js';
import {
  criarCanvas,
  criarRuido,
  criarSorteador,
  circulo,
  formar,
  pintar,
  tracarArcoGotico,
} from './pincel.js';
import { ARMAS, SPRITES } from './sprites.js';

const LARGURA = 480;
const ALTURA = 270;
const LUA = { x: 338, y: 84, raio: 56 };

/** Inimigos parados na colina: y é a altura dos pés. */
const VIGIAS = [
  { tipo: 'penitente', x: 268, y: 246 },
  { tipo: 'lanceiro', x: 334, y: 238 },
  { tipo: 'besteiro', x: 404, y: 244 },
];

const prefereMenosMovimento = window.matchMedia('(prefers-reduced-motion: reduce)');

export class TelaInicial {
  constructor(canvas) {
    canvas.width = LARGURA;
    canvas.height = ALTURA;
    this.contexto = canvas.getContext('2d');
    this.fundo = criarPaisagem();
    this.nevoa = criarNevoa([196, 170, 168], 8);
    this.brasas = criarBrasas();
  }

  desenhar(tempoReal) {
    const tempo = prefereMenosMovimento.matches ? 0 : tempoReal;
    const { contexto } = this;
    contexto.imageSmoothingEnabled = false;
    contexto.drawImage(this.fundo, 0, 0);

    this.desenharCorvos(tempo);
    const area = { x: 0, y: 130, largura: LARGURA, altura: 80 };
    desenharNevoa(contexto, this.nevoa, area, tempo, 6, 0.4);

    desenharColina(contexto);
    VIGIAS.forEach((vigia, indice) => this.desenharVigia(vigia, tempo, indice));
    const areaBaixa = { x: 0, y: 205, largura: LARGURA, altura: 65 };
    desenharNevoa(contexto, this.nevoa, areaBaixa, tempo, -9, 0.38);
    this.desenharBrasas(tempo);
  }

  desenharVigia({ tipo, x, y }, tempo, indice) {
    const { contexto } = this;
    const QUADROS_POR_SEGUNDO = 4;
    const { normal: quadros, olhos: olhosPorQuadro } = SPRITES[tipo];
    // O índice desencontra a respiração dos três.
    const quadro = Math.floor(tempo * QUADROS_POR_SEGUNDO + indice * 2) % quadros.length;
    const imagem = quadros[quadro];
    const esquerda = x - imagem.width / 2;
    const topo = y - imagem.height;
    const alturaDaMao = y - 24;

    // Espelhados, para olharem na direção do menu.
    contexto.save();
    contexto.translate(x, 0);
    contexto.scale(-1, 1);
    contexto.translate(-x, 0);
    const arma = ARMAS[tipo];
    if (arma && tipo === 'lanceiro') {
      contexto.save();
      contexto.translate(x + 2, alturaDaMao + 4);
      contexto.rotate(-Math.PI / 2.15); // lança em pé
      contexto.drawImage(arma.imagem, -arma.cabo.x, -arma.cabo.y);
      contexto.restore();
    }
    contexto.drawImage(imagem, esquerda, topo);
    if (arma && tipo === 'besteiro') {
      contexto.drawImage(arma.imagem, x - arma.cabo.x + 2, alturaDaMao + 4 - arma.cabo.y);
    }
    const olhos = olhosPorQuadro[quadro];
    const pulsacao = 0.65 + Math.sin(tempo * 2.4 + indice) * 0.2;
    desenharBrilho(contexto, '#ff8a3c', esquerda + olhos.x, topo + olhos.y, 13, pulsacao);
    contexto.restore();
  }

  desenharCorvos(tempo) {
    for (let i = 0; i < 6; i++) {
      const x = ((tempo * (9 + i) + i * 97) % (LARGURA + 40)) - 20;
      const y = 40 + i * 13 + Math.sin(tempo * 0.8 + i) * 5;
      const asa = Math.sin(tempo * 7 + i * 1.7) * 3;
      formar(this.contexto, '#1a1420', [
        [x - 6, y - asa],
        [x, y - 1],
        [x + 6, y - asa],
        [x, y + 2],
      ]);
    }
  }

  desenharBrasas(tempo) {
    for (const brasa of this.brasas) {
      const subida = (tempo * brasa.velocidade + brasa.inicio) % ALTURA;
      const y = ALTURA - subida;
      const x = brasa.x + Math.sin(tempo + brasa.inicio) * 8;
      this.contexto.globalAlpha = 1 - subida / ALTURA;
      pintar(this.contexto, '#ffb06a', Math.round(x), Math.round(y), brasa.tamanho, brasa.tamanho);
    }
    this.contexto.globalAlpha = 1;
  }
}

function criarBrasas() {
  const sortear = criarSorteador(91);
  return Array.from({ length: 34 }, () => ({
    x: sortear() * LARGURA,
    inicio: sortear() * ALTURA,
    velocidade: 6 + sortear() * 12,
    tamanho: sortear() < 0.3 ? 2 : 1,
  }));
}

/* ==================== FUNDO ==================== */

function criarPaisagem() {
  const canvas = criarCanvas(LARGURA, ALTURA);
  const contexto = canvas.getContext('2d');
  pintarCeu(contexto);
  pintarLua(contexto);
  pintarMontanhas(contexto);
  pintarAbadia(contexto);
  return canvas;
}

/** Faixas de cor com a borda pontilhada, truque clássico de pixel art. */
function pintarCeu(contexto) {
  const faixas = ['#1b1a2e', '#272039', '#3a2844', '#54324c', '#734050', '#945352', '#b16b57'];
  const ruido = criarRuido(3);
  const alturaDoCeu = 200;

  for (let y = 0; y < ALTURA; y++) {
    for (let x = 0; x < LARGURA; x++) {
      const pontilhado = ((x + y) % 2) * 0.35 + ((x + y * 2) % 4) * 0.08;
      const nuvem = (ruido(x / 60, y / 13) - 0.5) * 1.8;
      const posicao = (y / alturaDoCeu) * faixas.length + pontilhado + nuvem;
      const indice = Math.max(0, Math.min(faixas.length - 1, Math.floor(posicao)));
      pintar(contexto, faixas[indice], x, y, 1, 1);
    }
  }
}

function pintarLua(contexto) {
  desenharBrilho(contexto, '#f0b48a', LUA.x, LUA.y, 130, 0.5);
  circulo(contexto, '#f3dcb8', LUA.x, LUA.y, LUA.raio);
  circulo(contexto, '#fbeccd', LUA.x - 6, LUA.y - 6, LUA.raio - 9);
  const crateras = [
    [-24, -18, 9],
    [14, -28, 6],
    [22, 6, 11],
    [-12, 20, 7],
    [-34, 8, 5],
    [4, -4, 5],
  ];
  for (const [x, y, raio] of crateras) circulo(contexto, '#e3c49e', LUA.x + x, LUA.y + y, raio);
}

function pintarMontanhas(contexto) {
  const ruido = criarRuido(17);
  const camadas = [
    { cor: '#6b3f50', base: 150, altura: 44, escala: 46 },
    { cor: '#4a2f45', base: 172, altura: 40, escala: 34 },
  ];
  camadas.forEach(({ cor, base, altura, escala }, indice) => {
    for (let x = 0; x < LARGURA; x++) {
      const relevo = ruido(x / escala + indice * 20, 1) + ruido(x / 8 + 7, 2) * 0.18;
      const topo = Math.round(base - relevo * altura);
      pintar(contexto, cor, x, topo, 1, ALTURA - topo);
    }
  });
}

/** Silhueta gótica: torres, agulhas, contrafortes e janelas acesas. */
function pintarAbadia(contexto) {
  const parede = '#2a1d31';
  const paredeClara = '#3b2840';
  const chao = 222;
  const torre = (x, largura, topo, alturaDaAgulha) => {
    pintar(contexto, parede, x - largura / 2, topo, largura, chao - topo);
    pintar(contexto, paredeClara, x - largura / 2, topo, 2, chao - topo);
    pintar(contexto, paredeClara, x - largura / 2 - 2, topo, largura + 4, 3);
    formar(contexto, parede, [
      [x - largura / 2 - 1, topo],
      [x, topo - alturaDaAgulha],
      [x + largura / 2 + 1, topo],
    ]);
    pintar(contexto, parede, x - 0.5, topo - alturaDaAgulha - 8, 1, 10); // cruz
    pintar(contexto, parede, x - 2.5, topo - alturaDaAgulha - 5, 5, 1);
  };

  // Nave central com telhado
  formar(contexto, parede, [
    [268, 150],
    [286, 126],
    [402, 126],
    [420, 150],
  ]);
  pintar(contexto, parede, 268, 150, 152, chao - 150);
  for (let x = 274; x < 420; x += 18) {
    pintar(contexto, paredeClara, x, 150, 3, chao - 150); // contrafortes
    formar(contexto, parede, [
      [x - 1, 150],
      [x + 1.5, 138],
      [x + 4, 150],
    ]);
  }

  torre(252, 24, 116, 46);
  torre(338, 30, 92, 62);
  torre(424, 24, 124, 42);
  torre(222, 14, 158, 26);
  torre(456, 16, 150, 30);

  const janela = (x, base, largura, altura) => {
    desenharBrilho(contexto, '#ff9a4a', x, base - altura / 2, altura * 1.1, 0.35);
    tracarArcoGotico(contexto, x, base, largura, altura);
    contexto.fillStyle = '#ffb968';
    contexto.fill();
    pintar(contexto, parede, x - 0.5, base - altura, 1, altura);
  };
  janela(252, 144, 6, 15);
  janela(424, 152, 6, 15);
  janela(338, 122, 8, 18);
  for (const x of [284, 302, 374, 392]) janela(x, 186, 7, 20);

  // Rosácea sobre o portal
  desenharBrilho(contexto, '#ff9a4a', 338, 148, 24, 0.5);
  circulo(contexto, '#ffc77e', 338, 148, 10);
  contexto.strokeStyle = parede;
  contexto.lineWidth = 1;
  for (let i = 0; i < 6; i++) {
    const angulo = (i * Math.PI) / 6;
    contexto.beginPath();
    contexto.moveTo(338 - Math.cos(angulo) * 10, 148 - Math.sin(angulo) * 10);
    contexto.lineTo(338 + Math.cos(angulo) * 10, 148 + Math.sin(angulo) * 10);
    contexto.stroke();
  }
  circulo(contexto, parede, 338, 148, 3);
}

/** Primeiro plano: morro, lápides e galhos secos. */
let colinaPronta = null;

function desenharColina(contexto) {
  colinaPronta ??= criarColina();
  contexto.drawImage(colinaPronta, 0, 0);
}

function criarColina() {
  const canvas = criarCanvas(LARGURA, ALTURA);
  const contexto = canvas.getContext('2d');
  const ruido = criarRuido(41);
  const sortear = criarSorteador(12);
  const alturaDoMorro = (x) =>
    Math.round(236 - Math.sin((x / LARGURA) * Math.PI * 0.95) * 10 + ruido(x / 24, 3) * 7);

  for (const x of [28, 74, 122, 176, 226, 300, 370, 442, 466]) {
    const y = alturaDoMorro(x) + 3;
    const altura = 14 + Math.floor(sortear() * 12);
    if (sortear() < 0.5) {
      pintar(contexto, '#3a2a3c', x - 2, y - altura - 6, 4, altura + 6); // cruz
      pintar(contexto, '#3a2a3c', x - 7, y - altura, 14, 4);
      pintar(contexto, '#6b4a55', x - 2, y - altura - 6, 1, altura + 6);
    } else {
      tracarArcoGotico(contexto, x, y, 14, altura); // lápide
      contexto.fillStyle = '#3a2a3c';
      contexto.fill();
      pintar(contexto, '#6b4a55', x - 7, y - altura + 9, 1, altura - 9);
    }
  }

  for (let x = 0; x < LARGURA; x++) {
    const topo = alturaDoMorro(x);
    pintar(contexto, '#191320', x, topo, 1, ALTURA - topo);
    pintar(contexto, '#3b2a3a', x, topo, 1, 1);
    if (sortear() < 0.45) pintar(contexto, '#251b2b', x, topo - 3, 1, 4); // capim
  }
  return canvas;
}
