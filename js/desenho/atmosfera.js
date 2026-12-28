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
 * Moldura vermelha com o centro transparente, para não esconder a luta.
 * Pintada uma vez só, em baixa resolução, como a escuridão.
 */
export function criarBordasDeAlerta(largura, altura) {
  const canvas = criarCanvas(largura / REDUCAO, altura / REDUCAO);
  const contexto = canvas.getContext('2d');

  // Com esta escala, um círculo de raio 1 vira uma elipse que encosta nas bordas.
  contexto.translate(canvas.width / 2, canvas.height / 2);
  contexto.scale(canvas.width / 2, canvas.height / 2);
  const RAIO_DOS_CANTOS = Math.SQRT2; // os cantos ficam mais longe que as bordas
  const degrade = contexto.createRadialGradient(0, 0, 0, 0, 0, RAIO_DOS_CANTOS);
  degrade.addColorStop(0.45, 'rgb(190 16 28 / 0%)');
  degrade.addColorStop(0.7, 'rgb(190 16 28 / 46%)');
  degrade.addColorStop(1, 'rgb(160 10 22 / 70%)');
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
