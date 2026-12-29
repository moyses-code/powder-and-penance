/**
 * ESCULTOR: monta um personagem peça por peça, com volume e textura.
 *
 * O pincel.js pinta cada polígono com uma cor só e aplica a luz no desenho
 * inteiro, no fim. Aqui cada peça recebe a própria luz: um lado claro, um lado
 * escuro e a textura do material. Por isso dá para separar o braço da capa
 * mesmo quando os dois têm a mesma cor.
 *
 * Também é aqui que o corpo se mexe. "mover" e "inclinar" deslocam os pontos
 * ANTES de virarem pixels, então o resultado continua sendo pixel art nítido em
 * qualquer pose.
 */

import { MATERIAIS, sortearPorPixel } from './materiais.js';
import { criarCanvas } from './pincel.js';

const COR_DO_CONTORNO = [13, 12, 16];
const COR_DO_PO = [168, 156, 132];
const TOM_DO_MEIO = 2; // cada material tem 5 tons, de 0 a 4
const TOM_MAIS_CLARO = 4;

export class Escultor {
  /**
   * "origem" é onde fica o ponto (0, 0) do desenho dentro do canvas. A cor do
   * contorno só precisa mudar em quem é escuro demais e sumiria no cenário.
   */
  constructor({ largura, altura, origem, corDoContorno = COR_DO_CONTORNO }) {
    this.largura = largura;
    this.altura = altura;
    this.origem = origem;
    this.corDoContorno = corDoContorno;
    this.canvas = criarCanvas(largura, altura);
    this.contexto = this.canvas.getContext('2d');
    this.imagem = this.contexto.createImageData(largura, altura);
    this.movimentos = []; // aplicados a cada ponto, do último para o primeiro
    this.usado = { esquerda: largura, direita: 0, topo: altura, base: 0 }; // onde há pintura
    this.marcas = {}; // pontos que o jogo precisa achar depois, como os olhos
    this.graos = []; // pó no ar (ver "esfarelar"); fica sem contorno
    this.vaos = new Set(); // buracos abertos pelo pó, que também ficam sem contorno
  }

  /* ---------- Movimento ---------- */

  /** Tudo que for desenhado dentro de "desenhar" passa por "movimento". */
  comMovimento(movimento, desenhar) {
    this.movimentos.push(movimento);
    desenhar();
    this.movimentos.pop();
  }

  /** Desloca e gira em torno de "pivo". O ângulo é em radianos. */
  mover({ x = 0, y = 0, angulo = 0, pivo = [0, 0] }, desenhar) {
    const cosseno = Math.cos(angulo);
    const seno = Math.sin(angulo);
    const girar = ([pontoX, pontoY]) => {
      const distanciaX = pontoX - pivo[0];
      const distanciaY = pontoY - pivo[1];
      return [
        pivo[0] + distanciaX * cosseno - distanciaY * seno + x,
        pivo[1] + distanciaX * seno + distanciaY * cosseno + y,
      ];
    };
    this.comMovimento(girar, desenhar);
  }

  /**
   * Dobra o corpo a partir da altura "base", como quem se curva: os pés ficam
   * parados e a cabeça é a que mais anda. Positivo inclina para a frente.
   */
  inclinar({ base, quantidade = 0, descer = 0 }, desenhar) {
    const ALTURA_DO_TRONCO = 30;
    const dobrar = ([x, y]) => {
      const parte = Math.max(0, base - y) / ALTURA_DO_TRONCO;
      return [x + quantidade * parte, y + descer];
    };
    this.comMovimento(dobrar, desenhar);
  }

  /**
   * Esmaga o desenho contra o chão e o espalha para os lados, como uma roupa que
   * ficou sem corpo dentro. "parte" vai de 0 (normal) a 1 (só um monte).
   */
  achatar({ chao, centro, parte }, desenhar) {
    const alturaQueSobra = misturar(1, 0.2, parte);
    const larguraNoFim = misturar(1, 1.25, parte);
    const esmagar = ([x, y]) => [
      centro + (x - centro) * larguraNoFim,
      chao - (chao - y) * alturaQueSobra,
    ];
    this.comMovimento(esmagar, desenhar);
  }

  /** Posição final de um ponto no canvas, depois de todos os movimentos. */
  posicionar(ponto) {
    const [x, y] = this.movimentos.reduceRight((atual, mover) => mover(atual), ponto);
    return [x + this.origem.x, y + this.origem.y];
  }

  /** Guarda onde um ponto foi parar (ver "marcas"). */
  marcar(nome, x, y) {
    const [canvasX, canvasY] = this.posicionar([x, y]);
    this.marcas[nome] = { x: canvasX, y: canvasY };
  }

  /* ---------- Peças ---------- */

  /** Polígono com luz e textura. "claridade" sobe ou desce a peça inteira, em tons. */
  peca(nomeDoMaterial, pontos, claridade = 0) {
    const material = MATERIAIS[nomeDoMaterial];
    const contorno = pontos.map((ponto) => this.posicionar(ponto));
    const area = calcularArea(contorno);
    const dentro = criarMascara(contorno, area);

    for (let y = area.topo; y <= area.base; y++) {
      for (let x = area.esquerda; x <= area.direita; x++) {
        if (!dentro(x, y)) continue;

        // A textura conta a partir do canto da peça, então anda junto com ela.
        const texturaX = x - area.esquerda;
        const texturaY = y - area.topo;
        const tom =
          TOM_DO_MEIO +
          claridade +
          this.calcularLuz(x, y, area, dentro) +
          material.textura(texturaX, texturaY);
        const tons = escolherTons(material, texturaX, texturaY);
        this.pintarPixel(x, y, tons[limitarTom(tom)]);
      }
    }
  }

  /** Quantos tons o pixel ganha ou perde. A luz vem de cima e da esquerda. */
  calcularLuz(x, y, area, dentro) {
    const posicaoX = (x - area.esquerda) / Math.max(1, area.direita - area.esquerda);
    const posicaoY = (y - area.topo) / Math.max(1, area.base - area.topo);
    const volume = (0.5 - posicaoX) * 1.1 + (0.5 - posicaoY) * 0.9;
    const alturaNoCorpo = 0.35 - (0.6 * y) / this.altura; // pés mais escuros

    const bordaClara = !dentro(x, y - 1) || !dentro(x - 1, y);
    const bordaEscura = !dentro(x, y + 1) || !dentro(x + 1, y);
    let borda = 0;
    if (bordaClara && !bordaEscura) borda = 0.9;
    if (bordaEscura && !bordaClara) borda = -1.2;
    return volume + alturaNoCorpo + borda;
  }

  /** Peça comprida e reta: ossos, cabos e correias. */
  haste(material, [inicioX, inicioY], [fimX, fimY], espessura, claridade = 0) {
    const comprimento = Math.hypot(fimX - inicioX, fimY - inicioY) || 1;
    const ladoX = ((inicioY - fimY) / comprimento) * (espessura / 2);
    const ladoY = ((fimX - inicioX) / comprimento) * (espessura / 2);
    this.peca(
      material,
      [
        [inicioX + ladoX, inicioY + ladoY],
        [fimX + ladoX, fimY + ladoY],
        [fimX - ladoX, fimY - ladoY],
        [inicioX - ladoX, inicioY - ladoY],
      ],
      claridade,
    );
  }

  disco(material, x, y, raio, claridade = 0) {
    const LADOS = 12;
    const pontos = Array.from({ length: LADOS }, (_, indice) => {
      const angulo = (indice / LADOS) * Math.PI * 2;
      return [x + Math.cos(angulo) * raio, y + Math.sin(angulo) * raio];
    });
    this.peca(material, pontos, claridade);
  }

  /** Retângulo de cor lisa, para o que é pequeno demais para ter textura. */
  detalhe(cor, x, y, largura = 1, altura = 1) {
    const [canvasX, canvasY] = this.posicionar([x, y]).map(Math.round);
    for (let linha = 0; linha < altura; linha++) {
      for (let coluna = 0; coluna < largura; coluna++) {
        this.pintarPixel(canvasX + coluna, canvasY + linha, cor);
      }
    }
  }

  /** Polígono de cor lisa, para buracos e sombras. */
  vazio(cor, pontos) {
    const contorno = pontos.map((ponto) => this.posicionar(ponto));
    percorrerPoligono(contorno, calcularArea(contorno), (x, y) => this.pintarPixel(x, y, cor));
  }

  /** Linha de 1 pixel de espessura: correntes, costuras e a corda da besta. */
  linha(cor, inicio, fim) {
    const [inicioX, inicioY] = this.posicionar(inicio);
    const [fimX, fimY] = this.posicionar(fim);
    const passos = Math.ceil(Math.max(Math.abs(fimX - inicioX), Math.abs(fimY - inicioY), 1));
    for (let passo = 0; passo <= passos; passo++) {
      const x = misturar(inicioX, fimX, passo / passos);
      const y = misturar(inicioY, fimY, passo / passos);
      this.pintarPixel(Math.floor(x), Math.floor(y), cor);
    }
  }

  pintarPixel(x, y, cor) {
    if (x < 0 || y < 0 || x >= this.largura || y >= this.altura) return;
    const { usado } = this;
    if (x < usado.esquerda) usado.esquerda = x;
    if (x > usado.direita) usado.direita = x;
    if (y < usado.topo) usado.topo = y;
    if (y > usado.base) usado.base = y;

    const [vermelho, verde, azul] = separarCanais(cor);
    const { data } = this.imagem;
    const posicao = (y * this.largura + x) * 4;
    data[posicao] = vermelho;
    data[posicao + 1] = verde;
    data[posicao + 2] = azul;
    data[posicao + 3] = 255;
  }

  /**
   * Transforma em pó o que já foi desenhado, de cima para baixo. "parte" vai de
   * 0 (inteiro) a 1 (não sobrou nada). Cada pixel que se solta ainda voa um
   * pouco, levado para trás, antes de sumir. "cor" e "subida" mudam o que sobra:
   * pó que assenta, fumaça que sobe ou cinza.
   */
  esfarelar(parte, { topo, chao, cor = COR_DO_PO, subida = 7 }) {
    const TEMPO_NO_AR = 0.3;
    const QUANTOS_VOAM = 0.45;
    const { largura, altura, imagem } = this;

    for (let y = 0; y < altura; y++) {
      for (let x = 0; x < largura; x++) {
        const posicao = (y * largura + x) * 4;
        if (imagem.data[posicao + 3] === 0) continue;

        // Quem está no alto se solta antes; o sorteio deixa a borda irregular.
        const alturaNoCorpo = (y - this.origem.y - topo) / (chao - topo);
        const sorteioDoTorrao = sortearPorPixel(Math.floor(x / 2), Math.floor(y / 2));
        const espera = 0.5 * Math.max(0, alturaNoCorpo) + 0.5 * sorteioDoTorrao;
        const tempoSolto = parte - espera * (1 - TEMPO_NO_AR);
        if (tempoSolto <= 0) continue;

        const canais = [...imagem.data.slice(posicao, posicao + 3)];
        imagem.data[posicao + 3] = 0;
        this.vaos.add(y * largura + x);
        const sorteio = sortearPorPixel(x + 53, y + 97);
        if (sorteio > QUANTOS_VOAM || tempoSolto > TEMPO_NO_AR) continue;
        const voo = tempoSolto / TEMPO_NO_AR;
        this.graos.push({
          x: Math.round(x - voo * (4 + sorteio * 26)),
          y: Math.round(y - voo * subida + voo ** 2 * 5),
          // Perde a cor enquanto voa, até ficar da cor do pó.
          canais: canais.map((canal, indice) => misturar(canal, cor[indice], voo)),
        });
      }
    }
  }

  /** Apaga o que já foi desenhado abaixo de "chao": serve para fincar uma lâmina. */
  enterrar(chao) {
    const primeiraLinha = Math.round(chao + this.origem.y);
    this.imagem.data.fill(0, Math.max(0, primeiraLinha) * this.largura * 4);
  }

  /* ---------- Final ---------- */

  /** Fecha o desenho com um contorno de 1 pixel e devolve o canvas. */
  finalizar() {
    const { largura, altura, imagem, usado } = this;
    const original = imagem.data.slice();
    const temCor = (x, y) =>
      x >= 0 && y >= 0 && x < largura && y < altura && original[(y * largura + x) * 4 + 3] > 0;

    // Só a parte pintada, com 1 pixel a mais de cada lado: o resto do canvas é vazio.
    const ultimaLinha = Math.min(altura - 1, usado.base + 1);
    const ultimaColuna = Math.min(largura - 1, usado.direita + 1);
    for (let y = Math.max(0, usado.topo - 1); y <= ultimaLinha; y++) {
      for (let x = Math.max(0, usado.esquerda - 1); x <= ultimaColuna; x++) {
        if (temCor(x, y) || this.vaos.has(y * largura + x)) continue;
        const encostaNoDesenho =
          temCor(x - 1, y) || temCor(x + 1, y) || temCor(x, y - 1) || temCor(x, y + 1);
        if (encostaNoDesenho) imagem.data.set([...this.corDoContorno, 255], (y * largura + x) * 4);
      }
    }
    for (const { x, y, canais } of this.graos) {
      if (x < 0 || y < 0 || x >= largura || y >= altura) continue;
      imagem.data.set([...canais, 255], (y * largura + x) * 4);
    }
    this.contexto.putImageData(imagem, 0, 0);
    return this.canvas;
  }
}

/* ==================== CONTAS DO CORPO ==================== */

/** Valor entre "inicio" (parte 0) e "fim" (parte 1). */
export function misturar(inicio, fim, parte) {
  return inicio + (fim - inicio) * parte;
}

/** O mesmo para um polígono inteiro: transforma uma forma em outra, ponto a ponto. */
export function misturarFormas(formaInicial, formaFinal, parte) {
  return formaInicial.map(([x, y], indice) => [
    misturar(x, formaFinal[indice][0], parte),
    misturar(y, formaFinal[indice][1], parte),
  ]);
}

/**
 * Queda com um quique, usada nas mortes. Recebe o tempo de 0 a 1 e devolve
 * quanto do caminho até o chão já foi percorrido, também de 0 a 1.
 */
export function cairComQuique(tempo) {
  const MOMENTO_DO_IMPACTO = 0.62;
  const ALTURA_DO_QUIQUE = 0.16;
  const parte = Math.max(0, Math.min(1, tempo));
  if (parte < MOMENTO_DO_IMPACTO) return (parte / MOMENTO_DO_IMPACTO) ** 2;
  const quique = (parte - MOMENTO_DO_IMPACTO) / (1 - MOMENTO_DO_IMPACTO);
  return 1 - Math.sin(quique * Math.PI) * ALTURA_DO_QUIQUE;
}

/** Repete "criarPose" para cada quadro. A fase vai de 0 até quase 1, sem repetir o início. */
export function criarCiclo(quantidade, criarPose) {
  return Array.from({ length: quantidade }, (_, indice) => criarPose(indice / quantidade));
}

/** Igual a criarCiclo, mas chega a 1 no último quadro: serve para o que não se repete. */
export function criarSequencia(quantidade, criarPose) {
  return Array.from({ length: quantidade }, (_, indice) => criarPose(indice / (quantidade - 1)));
}

/**
 * Onde fica o joelho (ou o cotovelo) de um membro de dois ossos iguais.
 * "lado" 1 dobra para a frente, como um joelho, e -1, para trás, como um cotovelo.
 */
export function calcularDobra([inicioX, inicioY], [fimX, fimY], tamanhoDoOsso, lado = 1) {
  const distancia = Math.hypot(fimX - inicioX, fimY - inicioY) || 1;
  const metade = distancia / 2;
  // Pitágoras: o osso é o lado maior; metade da distância e a dobra são os outros.
  const saliencia = Math.sqrt(Math.max(0, tamanhoDoOsso ** 2 - metade ** 2));
  return [
    (inicioX + fimX) / 2 + ((fimY - inicioY) / distancia) * saliencia * lado,
    (inicioY + fimY) / 2 - ((fimX - inicioX) / distancia) * saliencia * lado,
  ];
}

/**
 * Quanto o pé está à frente (x) e fora do chão (y) em cada momento do passo.
 * A fase vai de 0 a 1: na primeira metade ele empurra o chão e na segunda volta
 * pelo ar.
 */
export function calcularPasso(fase, comprimento, altura) {
  const angulo = fase * Math.PI * 2;
  return {
    x: Math.cos(angulo) * comprimento,
    y: Math.min(0, Math.sin(angulo)) * altura,
  };
}

/* ==================== CONTAS DOS PIXELS ==================== */

function calcularArea(pontos) {
  const todosX = pontos.map(([x]) => x);
  const todosY = pontos.map(([, y]) => y);
  return {
    esquerda: Math.floor(Math.min(...todosX)),
    direita: Math.ceil(Math.max(...todosX)),
    topo: Math.floor(Math.min(...todosY)),
    base: Math.ceil(Math.max(...todosY)),
  };
}

/**
 * Chama "pintar(x, y)" para cada pixel do polígono. Em vez de testar pixel por
 * pixel, acha onde cada linha cruza as bordas: entre o 1º e o 2º cruzamento está
 * dentro, entre o 2º e o 3º está fora, e assim por diante.
 */
function percorrerPoligono(contorno, { topo, base }, pintar) {
  const MEIO = 0.5; // vale o centro do pixel
  for (let y = topo; y <= base; y++) {
    const cruzamentos = calcularCruzamentos(contorno, y + MEIO);
    for (let i = 0; i + 1 < cruzamentos.length; i += 2) {
      const fim = cruzamentos[i + 1];
      for (let x = Math.ceil(cruzamentos[i] - MEIO); x + MEIO < fim; x++) pintar(x, y);
    }
  }
}

/** Em que x a linha horizontal "y" cruza cada borda, da esquerda para a direita. */
function calcularCruzamentos(contorno, y) {
  const cruzamentos = [];
  for (let i = 0, anterior = contorno.length - 1; i < contorno.length; anterior = i++) {
    const [atualX, atualY] = contorno[i];
    const [anteriorX, anteriorY] = contorno[anterior];
    if (atualY > y === anteriorY > y) continue;
    cruzamentos.push(((anteriorX - atualX) * (y - atualY)) / (anteriorY - atualY) + atualX);
  }
  return cruzamentos.sort((a, b) => a - b);
}

/**
 * Responde se um pixel faz parte da peça. A conta é feita uma vez para cada um e
 * guardada, porque a luz pergunta também pelos quatro vizinhos.
 */
function criarMascara(contorno, area) {
  const { esquerda, direita, topo, base } = area;
  const largura = direita - esquerda + 1;
  const pixels = new Uint8Array(largura * (base - topo + 1));
  percorrerPoligono(contorno, area, (x, y) => {
    pixels[(y - topo) * largura + (x - esquerda)] = 1;
  });
  return (x, y) => {
    if (x < esquerda || x > direita || y < topo || y > base) return false;
    return pixels[(y - topo) * largura + (x - esquerda)] === 1;
  };
}

/** Blocos de 2x2 pixels, para a ferrugem virar mancha e não chuvisco. */
function escolherTons({ tons, manchas }, x, y) {
  if (!manchas) return tons;
  const sorteio = sortearPorPixel(Math.floor(x / 2) + 31, Math.floor(y / 2) + 17);
  return sorteio < manchas.quantidade ? manchas.tons : tons;
}

function limitarTom(tom) {
  return Math.max(0, Math.min(TOM_MAIS_CLARO, Math.round(tom)));
}

/** Cores já convertidas. São poucas e se repetem em milhares de pixels. */
const CANAIS_POR_COR = new Map();

/** "#rrggbb" vira [vermelho, verde, azul]. */
function separarCanais(cor) {
  if (!CANAIS_POR_COR.has(cor)) {
    const canais = [1, 3, 5].map((inicio) => parseInt(cor.slice(inicio, inicio + 2), 16));
    CANAIS_POR_COR.set(cor, canais);
  }
  return CANAIS_POR_COR.get(cor);
}
