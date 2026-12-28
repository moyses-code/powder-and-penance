/**
 * NAVEGAÇÃO: como os inimigos contornam as paredes.
 *
 * Técnica: "campo de fluxo" (flow field). A partir do bloco do jogador,
 * espalhamos números para os vizinhos: 0 onde ele está, 1 ao lado, 2 depois...
 * Para chegar ao jogador, basta ir sempre ao vizinho de menor número.
 *
 * A vantagem é fazer uma única conta que serve para todos os inimigos, em vez
 * de calcular um caminho para cada um.
 */

import { ARENA } from './configuracao.js';
import { centroDoBloco, converterParaBloco, ehSolido, temCaminhoLivre } from './mapa.js';

// Tempos em segundos.
const TEMPO_MINIMO_DE_DESVIO = 0.35;
const DURACAO_DA_ROTA = 2;

const VIZINHOS_RETOS = [
  { coluna: 0, linha: -1 },
  { coluna: 0, linha: 1 },
  { coluna: -1, linha: 0 },
  { coluna: 1, linha: 0 },
];

export class CampoDeNavegacao {
  constructor() {
    this.distancias = [];
    this.blocoDoAlvo = null;
  }

  /** Só refaz a conta quando o jogador muda de bloco. */
  atualizar(alvo) {
    const coluna = converterParaBloco(alvo.x);
    const linha = converterParaBloco(alvo.y);
    if (this.blocoDoAlvo?.coluna === coluna && this.blocoDoAlvo?.linha === linha) return;

    this.blocoDoAlvo = { coluna, linha };
    this.calcularDistancias();
  }

  /** Busca em largura (BFS): visita os blocos do mais perto ao mais longe. */
  calcularDistancias() {
    this.distancias = Array.from({ length: ARENA.linhas }, () =>
      new Array(ARENA.colunas).fill(Infinity),
    );

    const fila = [this.blocoDoAlvo];
    this.distancias[this.blocoDoAlvo.linha][this.blocoDoAlvo.coluna] = 0;

    for (let i = 0; i < fila.length; i++) {
      const atual = fila[i];
      const proximaDistancia = this.distancias[atual.linha][atual.coluna] + 1;

      for (const vizinho of VIZINHOS_RETOS) {
        const coluna = atual.coluna + vizinho.coluna;
        const linha = atual.linha + vizinho.linha;
        const jaVisitado = this.distancias[linha]?.[coluna] !== Infinity;
        if (ehSolido(coluna, linha) || jaVisitado) continue;

        this.distancias[linha][coluna] = proximaDistancia;
        fila.push({ coluna, linha });
      }
    }
  }

  /** Vetor de tamanho 1 que leva "corpo" em direção a "alvo". */
  obterDirecao(corpo, alvo, dt) {
    const destino = this.escolherDestino(corpo, alvo, dt);
    const x = destino.x - corpo.x;
    const y = destino.y - corpo.y;
    const distancia = Math.hypot(x, y) || 1;
    return { x: x / distancia, y: y / distancia };
  }

  /**
   * Vai direto quando o caminho está livre; senão, contorna bloco a bloco.
   *
   * Quem começa a contornar continua por um tempo mínimo. Se a decisão fosse
   * refeita a cada passo, na quina da parede o inimigo alternaria entre "ir
   * direto" e "contornar" e ficaria parado no lugar para sempre.
   */
  escolherDestino(corpo, alvo, dt) {
    corpo.tempoDeDesvio = Math.max(0, corpo.tempoDeDesvio - dt);
    if (corpo.tempoDeDesvio === 0) {
      if (temCaminhoLivre(corpo, alvo, corpo.raio)) return alvo;
      corpo.tempoDeDesvio = TEMPO_MINIMO_DE_DESVIO;
    }
    this.manterRota(corpo, dt);
    return this.obterProximoPonto(corpo, corpo.rota.distancias);
  }

  /**
   * Cada inimigo guarda os números do campo e só pega os novos de tempos em
   * tempos, ou quando chega ao fim da rota.
   *
   * Sem isso, se o jogador ficasse indo e voltando entre dois blocos, o melhor
   * lado para contornar uma parede mudaria toda hora. O inimigo trocaria de
   * lado sem parar, nunca chegaria, e a rodada não terminaria.
   */
  manterRota(corpo, dt) {
    if (corpo.rota) {
      corpo.rota.tempoRestante -= dt;
      const coluna = converterParaBloco(corpo.x);
      const linha = converterParaBloco(corpo.y);
      const chegouAoFim = corpo.rota.distancias[linha]?.[coluna] === 0;
      if (corpo.rota.tempoRestante > 0 && !chegouAoFim) return;
    }
    corpo.rota = { distancias: this.distancias, tempoRestante: DURACAO_DA_ROTA };
  }

  /** Centro do bloco vizinho com o menor número, ou seja, mais perto do alvo. */
  obterProximoPonto(corpo, distancias) {
    const coluna = converterParaBloco(corpo.x);
    const linha = converterParaBloco(corpo.y);
    let melhor = { coluna, linha };
    let menorDistancia = distancias[linha]?.[coluna] ?? Infinity;

    for (const vizinho of VIZINHOS_RETOS) {
      const candidato = {
        coluna: coluna + vizinho.coluna,
        linha: linha + vizinho.linha,
      };
      const distancia = distancias[candidato.linha]?.[candidato.coluna] ?? Infinity;
      if (distancia < menorDistancia) {
        menorDistancia = distancia;
        melhor = candidato;
      }
    }
    return centroDoBloco(melhor.coluna, melhor.linha);
  }
}
