/**
 * PINCEL: ferramentas de desenho usadas por cenário, objetos e personagens.
 *
 * A arte do jogo é feita por código. Desenhamos formas simples (polígonos) e
 * "finalizarArte" transforma o resultado em pixel art: bordas duras, contorno
 * escuro e luz vinda de cima e da esquerda.
 */

/**
 * Pixels de arte para cada unidade do jogo. As regras usam a arena de 480x272;
 * a arte tem o dobro dessa resolução, para caber mais detalhe.
 */
export const DENSIDADE = 2;

const COR_DO_CONTORNO = [13, 12, 16];
const OPACIDADE_MINIMA = 110; // abaixo disso o pixel vira transparente

export function criarCanvas(largura, altura) {
  const canvas = document.createElement('canvas');
  canvas.width = largura;
  canvas.height = altura;
  return canvas;
}

export function pintar(contexto, cor, x, y, largura, altura) {
  contexto.fillStyle = cor;
  contexto.fillRect(x, y, largura, altura);
}

/** Polígono preenchido. "pontos" é uma lista de pares [x, y]. */
export function formar(contexto, cor, pontos) {
  contexto.fillStyle = cor;
  contexto.beginPath();
  pontos.forEach(([x, y]) => contexto.lineTo(x, y));
  contexto.closePath();
  contexto.fill();
}

export function circulo(contexto, cor, x, y, raio) {
  contexto.fillStyle = cor;
  contexto.beginPath();
  contexto.arc(x, y, raio, 0, Math.PI * 2);
  contexto.fill();
}

/** Arco gótico (pontudo), usado em janelas e portais. */
export function tracarArcoGotico(contexto, centroX, base, largura, altura) {
  const metade = largura / 2;
  const inicioDoArco = base - altura + largura * 0.8;
  contexto.beginPath();
  contexto.moveTo(centroX - metade, base);
  contexto.lineTo(centroX - metade, inicioDoArco);
  contexto.quadraticCurveTo(centroX - metade, inicioDoArco - metade, centroX, base - altura);
  contexto.quadraticCurveTo(
    centroX + metade,
    inicioDoArco - metade,
    centroX + metade,
    inicioDoArco,
  );
  contexto.lineTo(centroX + metade, base);
  contexto.closePath();
}

/** Multiplica o brilho de uma cor "#rrggbb": 1.2 clareia, 0.8 escurece. */
export function ajustarBrilho(cor, fator) {
  const canais = [1, 3, 5].map((inicio) => parseInt(cor.slice(inicio, inicio + 2), 16));
  return `rgb(${canais.map((canal) => Math.min(255, Math.round(canal * fator))).join(' ')})`;
}

/**
 * Gerador de números "aleatórios" com semente: a mesma semente produz sempre
 * a mesma sequência, então um mapa é igual em toda partida.
 */
export function criarSorteador(semente) {
  let valor = semente;
  return () => {
    valor = (valor * 16807) % 2147483647;
    return valor / 2147483647;
  };
}

/**
 * Ruído suave: números de 0 a 1 que variam aos poucos no espaço. É o que dá
 * aparência natural a manchas, grama e névoa. O padrão se repete a cada
 * "periodo" unidades, o que permite emendar a névoa sem costura visível.
 */
export function criarRuido(semente, periodo = 64) {
  const sortear = criarSorteador(semente);
  const grade = Array.from({ length: periodo * periodo }, sortear);
  const valorDaGrade = (x, y) => grade[(y % periodo) * periodo + (x % periodo)];
  const suavizar = (t) => t * t * (3 - 2 * t);
  const misturar = (a, b, t) => a + (b - a) * t;

  return (x, y) => {
    const colunaEsquerda = Math.floor(x);
    const linhaDeCima = Math.floor(y);
    const avancoX = suavizar(x - colunaEsquerda);
    const avancoY = suavizar(y - linhaDeCima);
    return misturar(
      misturar(
        valorDaGrade(colunaEsquerda, linhaDeCima),
        valorDaGrade(colunaEsquerda + 1, linhaDeCima),
        avancoX,
      ),
      misturar(
        valorDaGrade(colunaEsquerda, linhaDeCima + 1),
        valorDaGrade(colunaEsquerda + 1, linhaDeCima + 1),
        avancoX,
      ),
      avancoY,
    );
  };
}

/**
 * Transforma um desenho de polígonos em pixel art com volume. A cor do contorno
 * só precisa mudar em personagens escuros, que sumiriam no cenário.
 */
export function finalizarArte(canvas, corDoContorno = COR_DO_CONTORNO) {
  const { width: largura, height: altura } = canvas;
  const contexto = canvas.getContext('2d');
  const imagem = contexto.getImageData(0, 0, largura, altura);
  const pixels = imagem.data; // 4 números por pixel: vermelho, verde, azul, opacidade
  const original = pixels.slice();

  const temCor = (x, y) =>
    x >= 0 &&
    y >= 0 &&
    x < largura &&
    y < altura &&
    original[(y * largura + x) * 4 + 3] > OPACIDADE_MINIMA;

  for (let y = 0; y < altura; y++) {
    for (let x = 0; x < largura; x++) {
      const posicao = (y * largura + x) * 4;

      if (!temCor(x, y)) {
        const encostaNoDesenho =
          temCor(x - 1, y) || temCor(x + 1, y) || temCor(x, y - 1) || temCor(x, y + 1);
        pixels.set(encostaNoDesenho ? [...corDoContorno, 255] : [0, 0, 0, 0], posicao);
        continue;
      }

      let brilho = 1.12 - (0.34 * y) / altura; // mais claro em cima
      if (!temCor(x, y - 1) || !temCor(x - 1, y)) brilho *= 1.45;
      else if (!temCor(x, y + 1) || !temCor(x + 1, y)) brilho *= 0.68;

      for (let canal = 0; canal < 3; canal++) {
        pixels[posicao + canal] = original[posicao + canal] * brilho;
      }
      pixels[posicao + 3] = 255;
    }
  }
  contexto.putImageData(imagem, 0, 0);
  return canvas;
}
