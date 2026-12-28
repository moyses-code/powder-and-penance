/**
 * ATMOSFERA: escuridão, luzes, névoa e bordas do alerta de vida.
 *
 * A escuridão é uma camada pintada por cima de tudo, na qual cada luz "abre
 * um buraco". Ela é feita em baixa resolução: é mais leve e, ao ampliar, as
 * bordas da luz ficam naturalmente macias.
 */

import { criarCanvas, criarRuido, pintar } from './pincel.js';

const REDUCAO = 4; // cada pixel da camada de escuridão cobre 4x4 unidades
const TAMANHO_DO_BRILHO = 64;
const LADO_DA_NEVOA = 256;

const brilhosProntos = new Map();

/** Mancha redonda que some nas bordas. Fica guardada para ser reutilizada. */
function obterBrilho(cor) {
  if (!brilhosProntos.has(cor)) {
    const canvas = criarCanvas(TAMANHO_DO_BRILHO, TAMANHO_DO_BRILHO);
    const contexto = canvas.getContext('2d');
    const meio = TAMANHO_DO_BRILHO / 2;
    const degrade = contexto.createRadialGradient(meio, meio, 0, meio, meio, meio);
    degrade.addColorStop(0, cor);
    degrade.addColorStop(1, `${cor}00`); // "00" no fim = totalmente transparente
    pintar(contexto, degrade, 0, 0, TAMANHO_DO_BRILHO, TAMANHO_DO_BRILHO);
    brilhosProntos.set(cor, canvas);
  }
  return brilhosProntos.get(cor);
}

/** Soma luz colorida ao que já está desenhado. */
export function desenharBrilho(contexto, cor, x, y, raio, intensidade) {
  contexto.save();
  contexto.globalCompositeOperation = 'lighter';
  contexto.globalAlpha = intensidade;
  contexto.imageSmoothingEnabled = true;
  contexto.drawImage(obterBrilho(cor), x - raio, y - raio, raio * 2, raio * 2);
  contexto.restore();
}

export class Escuridao {
  constructor(largura, altura) {
    this.largura = largura;
    this.altura = altura;
    this.camada = criarCanvas(largura / REDUCAO, altura / REDUCAO);
  }

  /** "luzes" é uma lista de { x, y, raio, forca }, com força de 0 a 1. */
  desenhar(contexto, cor, luzes) {
    const camada = this.camada.getContext('2d');
    camada.globalCompositeOperation = 'source-over';
    camada.globalAlpha = 1;
    camada.clearRect(0, 0, this.camada.width, this.camada.height);
    pintar(camada, cor, 0, 0, this.camada.width, this.camada.height);

    // Neste modo, o que é "desenhado" na verdade apaga a escuridão.
    camada.globalCompositeOperation = 'destination-out';
    for (const luz of luzes) {
      const raio = luz.raio / REDUCAO;
      camada.globalAlpha = luz.forca;
      camada.drawImage(
        obterBrilho('#ffffff'),
        luz.x / REDUCAO - raio,
        luz.y / REDUCAO - raio,
        raio * 2,
        raio * 2,
      );
    }

    contexto.save();
    contexto.imageSmoothingEnabled = true;
    contexto.drawImage(this.camada, 0, 0, this.largura, this.altura);
    contexto.restore();
  }
}

/** Textura que se repete sem emenda. "cor" é [vermelho, verde, azul]. */
export function criarNevoa(cor, semente = 5) {
  const periodo = 8;
  const ruidoGrande = criarRuido(semente, periodo);
  const ruidoPequeno = criarRuido(semente + 1, periodo * 3);
  const canvas = criarCanvas(LADO_DA_NEVOA, LADO_DA_NEVOA);
  const contexto = canvas.getContext('2d');
  const imagem = contexto.createImageData(LADO_DA_NEVOA, LADO_DA_NEVOA);

  for (let y = 0; y < LADO_DA_NEVOA; y++) {
    for (let x = 0; x < LADO_DA_NEVOA; x++) {
      const posicaoX = (x / LADO_DA_NEVOA) * periodo;
      const posicaoY = (y / LADO_DA_NEVOA) * periodo;
      const densidade =
        ruidoGrande(posicaoX, posicaoY) * 0.7 + ruidoPequeno(posicaoX * 3, posicaoY * 3) * 0.3;
      const opacidade = Math.max(0, densidade - 0.42) * 420;
      imagem.data.set([...cor, opacidade], (y * LADO_DA_NEVOA + x) * 4);
    }
  }
  contexto.putImageData(imagem, 0, 0);
  return canvas;
}

/** Cobre a área com cópias da textura, deslocadas conforme o tempo passa. */
export function desenharNevoa(contexto, nevoa, area, tempo, velocidade, opacidade) {
  const largura = LADO_DA_NEVOA * 1.6;
  const altura = LADO_DA_NEVOA * 0.8;
  const deslocamento = (((tempo * velocidade) % largura) + largura) % largura;

  contexto.save();
  contexto.globalAlpha = opacidade;
  contexto.imageSmoothingEnabled = true;
  for (let y = area.y; y < area.y + area.altura; y += altura) {
    for (let x = area.x - deslocamento; x < area.x + area.largura; x += largura) {
      contexto.drawImage(nevoa, x, y, largura, altura);
    }
  }
  contexto.restore();
}

/**
 * Molduras vermelhas do alerta de vida. Cada ponto é [distância do centro, cor]:
 * 0 é o centro da tela, 1 é o meio de cada borda e 1.41 é o canto.
 */
export const BORDAS_DO_AVISO = [
  [0.64, 'rgb(190 16 28 / 0%)'],
  [1, 'rgb(190 16 28 / 46%)'],
  [1.41, 'rgb(160 10 22 / 70%)'],
];

/** Somada à primeira quando o jogador está quase morrendo. Chega mais perto do centro. */
export const BORDAS_DA_MORTE = [
  [0.3, 'rgb(170 0 14 / 0%)'],
  [0.65, 'rgb(170 0 14 / 34%)'],
  [1, 'rgb(150 0 12 / 58%)'],
  [1.41, 'rgb(110 0 8 / 75%)'],
];

/** Pintada uma vez só, em baixa resolução, como a escuridão. */
export function criarBordasDeAlerta(largura, altura, pontos) {
  const canvas = criarCanvas(largura / REDUCAO, altura / REDUCAO);
  const contexto = canvas.getContext('2d');

  // Com esta escala, um círculo de raio 1 vira uma elipse que encosta nas bordas.
  contexto.translate(canvas.width / 2, canvas.height / 2);
  contexto.scale(canvas.width / 2, canvas.height / 2);
  const RAIO_DOS_CANTOS = Math.SQRT2;
  const degrade = contexto.createRadialGradient(0, 0, 0, 0, 0, RAIO_DOS_CANTOS);
  for (const [distancia, cor] of pontos) degrade.addColorStop(distancia / RAIO_DOS_CANTOS, cor);
  pintar(contexto, degrade, -1, -1, 2, 2);
  return canvas;
}

/** Cobre a tela inteira. "forca" vai de 0 a 1. */
export function desenharBordasDeAlerta(contexto, bordas, forca) {
  const { width, height } = contexto.canvas;
  contexto.save();
  contexto.resetTransform(); // ignora o zoom e o tremor: as bordas são da tela, não da arena
  contexto.globalAlpha = forca;
  contexto.imageSmoothingEnabled = true;
  contexto.drawImage(bordas, 0, 0, width, height);
  contexto.restore();
}
