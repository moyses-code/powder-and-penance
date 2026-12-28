/**
 * MAPA: colisão com paredes e linha de visão no mapa em uso.
 * Os desenhos das arenas ficam em mapas.js.
 */

import { ARENA } from './configuracao.js';
import { MAPAS } from './mapas.js';

/** Mapa em uso. Só carregarMapa() deve trocar este valor. */
let mapaAtual = MAPAS[0];

export function carregarMapa(mapa) {
  mapaAtual = mapa;
}

/** Distância, em pixels, entre os pontos testados na linha de visão. */
const PRECISAO_DA_VISAO = 4;

export function obterBloco(coluna, linha) {
  // Fora do mapa conta como parede, para nada escapar da arena.
  return mapaAtual.desenho[linha]?.[coluna] ?? '#';
}

export function ehSolido(coluna, linha) {
  return obterBloco(coluna, linha) !== '.';
}

export function pontoEstaEmParede(x, y) {
  return ehSolido(converterParaBloco(x), converterParaBloco(y));
}

/** Pixel -> número da coluna ou da linha. */
export function converterParaBloco(valor) {
  return Math.floor(valor / ARENA.tamanhoBloco);
}

/** Coluna e linha -> pixel no centro do bloco. */
export function centroDoBloco(coluna, linha) {
  return {
    x: (coluna + 0.5) * ARENA.tamanhoBloco,
    y: (linha + 0.5) * ARENA.tamanhoBloco,
  };
}

export function listarBlocosLivres() {
  const livres = [];
  for (let linha = 0; linha < ARENA.linhas; linha++) {
    for (let coluna = 0; coluna < ARENA.colunas; coluna++) {
      if (!ehSolido(coluna, linha)) livres.push({ coluna, linha });
    }
  }
  return livres;
}

/**
 * Move um corpo circular e o empurra para fora das paredes em que entrar.
 * O empurrão é o que faz o corpo deslizar pela parede em vez de grudar.
 */
export function moverComColisao(corpo, deslocamentoX, deslocamentoY) {
  corpo.x += deslocamentoX;
  corpo.y += deslocamentoY;

  const primeiraColuna = converterParaBloco(corpo.x - corpo.raio);
  const ultimaColuna = converterParaBloco(corpo.x + corpo.raio);
  const primeiraLinha = converterParaBloco(corpo.y - corpo.raio);
  const ultimaLinha = converterParaBloco(corpo.y + corpo.raio);

  for (let linha = primeiraLinha; linha <= ultimaLinha; linha++) {
    for (let coluna = primeiraColuna; coluna <= ultimaColuna; coluna++) {
      if (ehSolido(coluna, linha)) empurrarParaFora(corpo, coluna, linha);
    }
  }
}

/** Colisão círculo x retângulo. */
function empurrarParaFora(corpo, coluna, linha) {
  const esquerda = coluna * ARENA.tamanhoBloco;
  const topo = linha * ARENA.tamanhoBloco;

  // Ponto do bloco que está mais perto do centro do círculo.
  const pontoX = limitar(corpo.x, esquerda, esquerda + ARENA.tamanhoBloco);
  const pontoY = limitar(corpo.y, topo, topo + ARENA.tamanhoBloco);

  const distanciaX = corpo.x - pontoX;
  const distanciaY = corpo.y - pontoY;
  const distancia = Math.hypot(distanciaX, distanciaY);

  // Distância zero = centro dentro do bloco. Não acontece porque ninguém
  // anda mais que o próprio raio em um único passo.
  if (distancia === 0 || distancia >= corpo.raio) return;

  const sobreposicao = corpo.raio - distancia;
  corpo.x += (distanciaX / distancia) * sobreposicao;
  corpo.y += (distanciaY / distancia) * sobreposicao;
}

export function limitar(valor, minimo, maximo) {
  return Math.max(minimo, Math.min(maximo, valor));
}

/**
 * Diz se dá para ir de "origem" a "destino" em linha reta sem tocar parede.
 * "folga" é a metade da largura do corredor testado: use o raio do corpo
 * para saber se ele cabe na passagem, ou 0 para testar só a visão.
 */
export function temCaminhoLivre(origem, destino, folga = 0) {
  const distanciaX = destino.x - origem.x;
  const distanciaY = destino.y - origem.y;
  const distancia = Math.hypot(distanciaX, distanciaY) || 1;

  // Vetor perpendicular ao caminho: aponta para as laterais do corredor.
  const lateralX = (-distanciaY / distancia) * folga;
  const lateralY = (distanciaX / distancia) * folga;
  const quantidadeDePontos = Math.ceil(distancia / PRECISAO_DA_VISAO);

  for (let i = 0; i <= quantidadeDePontos; i++) {
    const x = origem.x + (distanciaX * i) / quantidadeDePontos;
    const y = origem.y + (distanciaY * i) / quantidadeDePontos;
    if (
      pontoEstaEmParede(x + lateralX, y + lateralY) ||
      pontoEstaEmParede(x - lateralX, y - lateralY)
    ) {
      return false;
    }
  }
  return true;
}
