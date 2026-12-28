/**
 * CENÁRIO: chão, paredes e a fachada gótica no alto da arena.
 *
 * Um mapa é pintado uma única vez, em camadas, e depois só copiado para a
 * tela. As medidas deste arquivo estão em pixels de arte (ver DENSIDADE).
 */

import { ALTURA_ARENA, ALTURA_DA_FACHADA, ARENA, LARGURA_ARENA, PORTA } from '../configuracao.js';
import {
  DENSIDADE,
  ajustarBrilho,
  circulo,
  criarCanvas,
  criarRuido,
  criarSorteador,
  formar,
  pintar,
  tracarArcoGotico,
} from './pincel.js';

const BLOCO = ARENA.tamanhoBloco * DENSIDADE; // 32
const LARGURA = LARGURA_ARENA * DENSIDADE; // 960
const TOPO_DA_ARENA = ALTURA_DA_FACHADA * DENSIDADE; // onde começa a linha 0 do mapa
const ALTURA = ALTURA_ARENA * DENSIDADE + TOPO_DA_ARENA;
const CENTRO = { x: LARGURA / 2, y: TOPO_DA_ARENA + (ALTURA_ARENA * DENSIDADE) / 2 };

const ALTURA_DA_FACE = 22; // parte da frente das paredes internas
const BASE_DA_FACHADA = TOPO_DA_ARENA + BLOCO;
const JANELAS = [80, 240, 720, 880]; // posição x de cada vitral
const COLUNAS = [160, 336, 624, 800]; // posição x de cada coluna com tocha

const PINTURAS_DE_PISO = {
  jardim: pintarJardim,
  ossario: pintarOssario,
  capela: pintarCapela,
};

/**
 * Devolve a imagem do mapa, a porta fechada recortada dela (para o renderizador
 * abrir as folhas) e a lista de tochas, em unidades do jogo.
 */
export function criarCenario(mapa) {
  const canvas = criarCanvas(LARGURA, ALTURA);
  // Reúne o que todas as etapas usam, para não repetir cinco argumentos.
  const tela = {
    contexto: canvas.getContext('2d', { willReadFrequently: true }),
    mapa,
    cores: mapa.cores,
    sortear: criarSorteador(mapa.semente),
    ruido: criarRuido(mapa.semente),
  };

  pintarLajes(tela);
  envelhecerPiso(tela);
  PINTURAS_DE_PISO[mapa.piso](tela);
  pintarLuzDosVitrais(tela);
  pintarSombrasNoChao(tela);
  pintarParedes(tela);
  pintarFachada(tela);
  escurecerBordas(tela);

  const tochas = COLUNAS.map((x) => ({
    x: x / DENSIDADE,
    y: (BASE_DA_FACHADA - 46 - TOPO_DA_ARENA) / DENSIDADE,
  }));
  return { imagem: canvas, portaFechada: recortarPorta(canvas), tochas };
}

/* ==================== CHÃO ==================== */

/** Lajes de larguras variadas, com um lado claro e outro escuro. */
function pintarLajes({ contexto, cores, sortear }) {
  pintar(contexto, cores.junta, 0, 0, LARGURA, ALTURA);
  const alturaDaLaje = BLOCO;

  for (let y = TOPO_DA_ARENA; y < ALTURA; y += alturaDaLaje) {
    let x = -Math.floor(sortear() * 40);
    while (x < LARGURA) {
      const largura = 28 + Math.floor(sortear() * 34);
      const cor = cores.pedras[Math.floor(sortear() * cores.pedras.length)];
      pintarPedra(contexto, cor, x, y, largura, alturaDaLaje);
      if (sortear() < 0.2) pintarRachadura(contexto, cores.junta, x + 6, y + 5, sortear);
      x += largura;
    }
  }
}

function pintarPedra(contexto, cor, x, y, largura, altura) {
  pintar(contexto, ajustarBrilho(cor, 0.78), x + 1, y + 1, largura - 2, altura - 2);
  pintar(contexto, ajustarBrilho(cor, 1.16), x + 1, y + 1, largura - 3, altura - 3);
  pintar(contexto, cor, x + 2, y + 2, largura - 4, altura - 4);
}

/** Caminho aleatório curto, sempre descendo um pouco. */
function pintarRachadura(contexto, cor, x, y, sortear) {
  for (let i = 0; i < 9; i++) {
    pintar(contexto, cor, x, y, 2, 2);
    x += Math.floor(sortear() * 5) - 1;
    y += Math.floor(sortear() * 3);
  }
}

/** Mistura manchas grandes e granulação fina, pixel por pixel. */
function envelhecerPiso({ contexto, cores, ruido, sortear }) {
  const imagem = contexto.getImageData(0, 0, LARGURA, ALTURA);
  const pixels = imagem.data;

  for (let y = 0; y < ALTURA; y++) {
    for (let x = 0; x < LARGURA; x++) {
      const manchaGrande = ruido(x / 75, y / 75);
      const manchaPequena = ruido(x / 14 + 20, y / 14 + 20);
      const brilho = 0.72 + manchaGrande * 0.3 + manchaPequena * 0.16 + sortear() * 0.08;
      const sujeira = Math.max(0, manchaGrande * 0.6 + manchaPequena * 0.5 - 0.58) * 1.5;

      const posicao = (y * LARGURA + x) * 4;
      for (let canal = 0; canal < 3; canal++) {
        const limpo = pixels[posicao + canal] * brilho;
        pixels[posicao + canal] = limpo + (cores.mancha[canal] - limpo) * sujeira;
      }
    }
  }
  contexto.putImageData(imagem, 0, 0);
}

/** Claustro: quatro canteiros de grama separados por caminhos de pedra. */
function pintarJardim(tela) {
  const { contexto, ruido, sortear } = tela;
  const verdes = ['#33502f', '#3b5c35', '#44683b', '#2d482c'];
  const estaNaGrama = (x, y) => {
    const irregularidade = (ruido(x / 11, y / 11) - 0.5) * 22;
    const longeDoCaminhoVertical = Math.abs(x - CENTRO.x) > 62 + irregularidade;
    const longeDoCaminhoHorizontal = Math.abs(y - CENTRO.y) > 44 + irregularidade;
    const longeDaPraca = Math.hypot(x - CENTRO.x, y - CENTRO.y) > 132 + irregularidade;
    const longeDasParedes =
      x > 72 + irregularidade &&
      x < LARGURA - 72 + irregularidade &&
      y > BASE_DA_FACHADA + 42 + irregularidade &&
      y < ALTURA - 68 + irregularidade;
    return longeDoCaminhoVertical && longeDoCaminhoHorizontal && longeDaPraca && longeDasParedes;
  };

  for (let y = TOPO_DA_ARENA; y < ALTURA; y += 2) {
    for (let x = 0; x < LARGURA; x += 2) {
      if (!estaNaGrama(x, y)) continue;
      const tom = ruido(x / 30 + 9, y / 30) * 0.7 + sortear() * 0.3;
      pintar(contexto, verdes[Math.floor(tom * verdes.length)], x, y, 2, 2);
    }
  }

  // Tufos de grama e pequenas flores pálidas
  for (let i = 0; i < 1500; i++) {
    const x = Math.floor(sortear() * LARGURA);
    const y = TOPO_DA_ARENA + Math.floor(sortear() * (ALTURA - TOPO_DA_ARENA));
    if (!estaNaGrama(x, y)) continue;
    pintar(contexto, '#5b8449', x, y - 4, 1, 5);
    pintar(contexto, '#4c7340', x + 2, y - 2, 1, 4);
    if (i % 14 === 0) {
      pintar(contexto, '#dfe6cf', x - 1, y - 6, 3, 3);
      pintar(contexto, '#d9b765', x, y - 5, 1, 1);
    }
  }
  pintarMosaico(tela, '#a5b3a4', '#46564e');
}

/** Cripta: círculo ritual brilhante e ossos espalhados. */
function pintarOssario(tela) {
  const { contexto, sortear } = tela;
  pintarMosaico(tela, '#69b5bd', '#373c55');

  for (let i = 0; i < 95; i++) {
    const x = 50 + sortear() * (LARGURA - 100);
    const y = BASE_DA_FACHADA + 14 + sortear() * (ALTURA - BASE_DA_FACHADA - 60);
    const longeDoCentro = Math.hypot(x - CENTRO.x, y - CENTRO.y) > 120;
    if (!longeDoCentro) continue;
    if (sortear() < 0.3) pintarCranio(contexto, x, y);
    else pintarOsso(contexto, x, y, sortear() * Math.PI);
  }
}

function pintarOsso(contexto, x, y, angulo) {
  contexto.save();
  contexto.translate(Math.round(x), Math.round(y));
  contexto.rotate(angulo);
  pintar(contexto, 'rgb(0 0 0 / 35%)', -6, 1, 13, 3);
  pintar(contexto, '#a9a894', -6, -1, 12, 2);
  for (const ponta of [-7, 5]) pintar(contexto, '#c3c1a8', ponta, -2, 3, 4);
  contexto.restore();
}

function pintarCranio(contexto, posicaoX, posicaoY) {
  const x = Math.round(posicaoX);
  const y = Math.round(posicaoY);
  pintar(contexto, 'rgb(0 0 0 / 35%)', x - 4, y + 5, 11, 3);
  pintar(contexto, '#c3c1a8', x - 4, y - 4, 9, 7);
  pintar(contexto, '#dcd9bf', x - 3, y - 5, 7, 2);
  pintar(contexto, '#a9a894', x - 2, y + 3, 6, 3);
  for (const olho of [-3, 2]) pintar(contexto, '#24232f', x + olho, y - 1, 2, 3);
}

/** Capela: tapete gasto do portal até o fundo, com bordas douradas. */
function pintarCapela(tela) {
  const { contexto, ruido, sortear } = tela;
  const metade = 46;

  for (let y = BASE_DA_FACHADA; y < ALTURA; y += 2) {
    for (let x = CENTRO.x - metade; x < CENTRO.x + metade; x += 2) {
      const estaRasgado = ruido(x / 13 + 5, y / 13) > 0.8;
      if (estaRasgado) continue;

      const distanciaDaBorda = metade - Math.abs(x + 1 - CENTRO.x);
      const ehDourado = distanciaDaBorda > 5 && distanciaDaBorda < 10;
      const losango = (Math.abs(x + 1 - CENTRO.x) + (y % 48)) % 48 < 4;
      let cor = ehDourado ? '#b08a48' : '#83242f';
      if (losango && distanciaDaBorda > 12) cor = '#a23a40';
      pintar(
        contexto,
        ajustarBrilho(cor, 0.78 + sortear() * 0.18 + ruido(x / 25, y / 25) * 0.2),
        x,
        y,
        2,
        2,
      );
    }
  }
  pintarMosaico(tela, '#c9a061', '#4a2630');

  // Papéis e cacos de vitral pelo chão
  for (let i = 0; i < 110; i++) {
    const cor = tela.cores.vitrais[i % tela.cores.vitrais.length];
    const x = Math.floor(50 + sortear() * (LARGURA - 100));
    const y = Math.floor(BASE_DA_FACHADA + 12 + sortear() * 200);
    formar(contexto, cor, [
      [x, y],
      [x + 4, y + 1],
      [x + 2, y + 4],
    ]);
  }
}

/** Rosácea no centro da arena: anéis e pétalas com partes apagadas. */
function pintarMosaico({ contexto, ruido }, corDoDesenho, corDoFundo) {
  const mosaico = criarCanvas(220, 220);
  const pincel = mosaico.getContext('2d');
  const centro = 110;
  pincel.translate(centro, centro);

  circulo(pincel, corDoFundo, 0, 0, 96);
  pincel.strokeStyle = corDoDesenho;
  for (const [raio, espessura] of [
    [94, 4],
    [84, 2],
    [44, 3],
    [16, 3],
  ]) {
    pincel.lineWidth = espessura;
    pincel.beginPath();
    pincel.arc(0, 0, raio, 0, Math.PI * 2);
    pincel.stroke();
  }

  const quantidadeDePetalas = 12;
  for (let i = 0; i < quantidadeDePetalas; i++) {
    pincel.save();
    pincel.rotate((i * Math.PI * 2) / quantidadeDePetalas);
    pincel.lineWidth = 2;
    pincel.beginPath();
    pincel.moveTo(0, -45);
    pincel.quadraticCurveTo(17, -64, 0, -83);
    pincel.quadraticCurveTo(-17, -64, 0, -45);
    pincel.stroke();
    circulo(pincel, corDoDesenho, 0, -64, 3);
    formar(pincel, corDoDesenho, [
      [0, -41],
      [4, -20],
      [-4, -20],
    ]);
    pincel.restore();
  }

  // Apaga pedaços para parecer pisado há séculos.
  for (let y = -centro; y < centro; y += 2) {
    for (let x = -centro; x < centro; x += 2) {
      if (ruido(x / 12 + 30, y / 12 + 30) > 0.66) pincel.clearRect(x, y, 2, 2);
    }
  }

  contexto.globalAlpha = 0.5;
  contexto.drawImage(mosaico, CENTRO.x - centro, CENTRO.y - centro);
  contexto.globalAlpha = 1;
}

/** Feixes de luz colorida que entram pelas janelas e caem no chão. */
function pintarLuzDosVitrais({ contexto, cores }) {
  const comprimento = 210;
  const inclinacao = 70;
  contexto.save();
  contexto.globalCompositeOperation = 'screen';

  for (const janela of JANELAS) {
    const sentido = janela < CENTRO.x ? 1 : -1; // todas apontam para o centro
    cores.vitrais.forEach((cor, indice) => {
      const larguraDaFaixa = 44 / cores.vitrais.length;
      const x = janela - 22 + indice * larguraDaFaixa;
      const desvio = inclinacao * sentido;
      const degrade = contexto.createLinearGradient(
        0,
        BASE_DA_FACHADA,
        0,
        BASE_DA_FACHADA + comprimento,
      );
      degrade.addColorStop(0, cor);
      degrade.addColorStop(1, '#000000'); // preto não altera nada no modo "screen"
      contexto.globalAlpha = 0.34;
      formar(contexto, degrade, [
        [x, BASE_DA_FACHADA],
        [x + larguraDaFaixa, BASE_DA_FACHADA],
        [x + larguraDaFaixa * 1.7 + desvio, BASE_DA_FACHADA + comprimento],
        [x + desvio, BASE_DA_FACHADA + comprimento],
      ]);
    });
  }
  contexto.restore();
}

/* ==================== PAREDES ==================== */

function percorrerBlocos(mapa, executar) {
  mapa.desenho.forEach((letras, linha) => {
    [...letras].forEach((letra, coluna) => {
      executar(letra, coluna, linha, coluna * BLOCO, TOPO_DA_ARENA + linha * BLOCO);
    });
  });
}

const ehParede = (mapa, coluna, linha) => (mapa.desenho[linha]?.[coluna] ?? '#') === '#';

/** Sombra em volta de tudo que é sólido, para "assentar" no chão. */
function pintarSombrasNoChao({ contexto, mapa }) {
  percorrerBlocos(mapa, (letra, coluna, linha, x, y) => {
    if (letra === '.') return;
    for (let camada = 1; camada <= 5; camada++) {
      const folga = camada * 2;
      const sombra = 'rgb(0 0 0 / 9%)';
      pintar(contexto, sombra, x - folga, y, BLOCO + folga * 2, BLOCO + folga * 2.4);
    }
  });
}

function pintarParedes({ contexto, mapa, cores, sortear }) {
  percorrerBlocos(mapa, (letra, coluna, linha, x, y) => {
    if (letra !== '#') return;
    pintarTopoDaParede(contexto, mapa, cores, coluna, linha, x, y, sortear);

    const ehVisivelDeFrente = !ehParede(mapa, coluna, linha + 1);
    if (ehVisivelDeFrente) {
      pintarTijolos(contexto, cores, x, y + BLOCO - ALTURA_DA_FACE, BLOCO, ALTURA_DA_FACE, sortear);
      pintarHera(contexto, cores, x, y + BLOCO - ALTURA_DA_FACE, sortear);
    }
  });
}

function pintarTopoDaParede(contexto, mapa, cores, coluna, linha, x, y, sortear) {
  const cor = ajustarBrilho(cores.topoDaParede, 0.92 + sortear() * 0.16);
  const borda = ajustarBrilho(cores.parede, 1.15);
  pintar(contexto, cor, x, y, BLOCO, BLOCO);
  pintar(contexto, cores.junta, x + 15, y, 1, BLOCO);
  pintar(contexto, cores.junta, x, y + 15, BLOCO, 1);

  // Borda clara somente nos lados que dão para o chão.
  if (!ehParede(mapa, coluna, linha - 1)) pintar(contexto, borda, x, y, BLOCO, 3);
  if (!ehParede(mapa, coluna - 1, linha)) pintar(contexto, borda, x, y, 3, BLOCO);
  if (!ehParede(mapa, coluna + 1, linha)) pintar(contexto, borda, x + BLOCO - 3, y, 3, BLOCO);
}

function pintarTijolos(contexto, cores, x, y, largura, altura, sortear) {
  const alturaDoTijolo = 10;
  pintar(contexto, cores.junta, x, y, largura, altura);

  for (let fileira = 0; fileira * alturaDoTijolo < altura; fileira++) {
    const topo = y + 2 + fileira * alturaDoTijolo;
    const alturaVisivel = Math.min(alturaDoTijolo, y + altura - topo);
    // Fileiras alternadas começam deslocadas, como em um muro de verdade.
    const inicio = fileira % 2 === 0 ? 0 : -8;
    for (let desvio = inicio; desvio < largura; desvio += 16) {
      const esquerda = Math.max(x, x + desvio);
      const direita = Math.min(x + largura, x + desvio + 16);
      const cor = ajustarBrilho(cores.parede, 0.76 + sortear() * 0.24);
      pintar(contexto, cor, esquerda, topo, direita - esquerda - 1, alturaVisivel - 1);
      pintar(
        contexto,
        ajustarBrilho(cores.parede, 1.12),
        esquerda,
        topo,
        direita - esquerda - 1,
        1,
      );
    }
  }
  pintar(contexto, ajustarBrilho(cores.parede, 1.35), x, y, largura, 2);
}

/** Ramos que caem do alto do muro. */
function pintarHera(contexto, cores, x, y, sortear) {
  if (sortear() > 0.42) return;
  for (let ramo = 0; ramo < 7; ramo++) {
    const ramoX = x + Math.floor(sortear() * (BLOCO - 4));
    const comprimento = 5 + sortear() * 16;
    for (let descida = -3; descida < comprimento; descida += 3) {
      const cor = ajustarBrilho(cores.planta, 0.75 + sortear() * 0.55);
      pintar(contexto, cor, ramoX + Math.floor(sortear() * 3), y + descida, 3, 3);
    }
  }
}

/* ==================== FACHADA ==================== */

function pintarFachada(tela) {
  const { contexto, cores, sortear } = tela;
  pintarTijolos(contexto, cores, 0, 0, LARGURA, BASE_DA_FACHADA, sortear);

  // Escurece o alto do muro, que some na noite.
  const degrade = contexto.createLinearGradient(0, 0, 0, BASE_DA_FACHADA);
  degrade.addColorStop(0, 'rgb(6 8 12 / 82%)');
  degrade.addColorStop(1, 'rgb(6 8 12 / 12%)');
  pintar(contexto, degrade, 0, 0, LARGURA, BASE_DA_FACHADA);

  JANELAS.forEach((x) => pintarVitral(tela, x));
  pintarPortal(tela);
  COLUNAS.forEach((x) => pintarColuna(tela, x));
  for (let x = 0; x < LARGURA; x += BLOCO) pintarHera(contexto, cores, x, 4, sortear);
  pintar(contexto, ajustarBrilho(cores.parede, 0.6), 0, BASE_DA_FACHADA - 5, LARGURA, 5); // rodapé
  pintar(contexto, ajustarBrilho(cores.parede, 1.1), 0, BASE_DA_FACHADA - 6, LARGURA, 1);
}

function pintarVitral({ contexto, cores, sortear }, x) {
  const base = BASE_DA_FACHADA - 16;
  tracarArcoGotico(contexto, x, base + 4, 62, 78);
  contexto.fillStyle = ajustarBrilho(cores.parede, 1.05);
  contexto.fill();

  contexto.save();
  tracarArcoGotico(contexto, x, base, 50, 68);
  contexto.clip();
  for (let linha = 0; linha < 7; linha++) {
    for (let coluna = 0; coluna < 5; coluna++) {
      const cor = cores.vitrais[Math.floor(sortear() * cores.vitrais.length)];
      const esquerda = x - 25 + coluna * 10;
      const topo = base - 70 + linha * 10;
      pintar(contexto, ajustarBrilho(cor, 0.7 + sortear() * 0.4), esquerda, topo, 10, 10);
    }
  }
  // Chumbo entre os vidros
  for (let desvio = -25; desvio <= 25; desvio += 10)
    pintar(contexto, '#1d1c26', x + desvio, base - 70, 1, 70);
  for (let desvio = 0; desvio < 70; desvio += 10)
    pintar(contexto, '#1d1c26', x - 25, base - desvio, 50, 1);
  pintar(contexto, '#1d1c26', x - 2, base - 70, 4, 70);
  contexto.restore();
}

/** Porta trancada, com três arcos um dentro do outro. */
function pintarPortal({ contexto, cores }) {
  const base = BASE_DA_FACHADA - 4;
  [
    [136, 94, 1.1],
    [120, 84, 0.72],
    [104, 74, 1],
  ].forEach(([largura, altura, brilho]) => {
    tracarArcoGotico(contexto, CENTRO.x, base, largura, altura);
    contexto.fillStyle = ajustarBrilho(cores.parede, brilho);
    contexto.fill();
  });

  contexto.save();
  tracarArcoGotico(contexto, CENTRO.x, base, 88, 64);
  contexto.clip();
  pintar(contexto, '#33241f', CENTRO.x - 44, base - 64, 88, 64);
  for (let desvio = -44; desvio < 44; desvio += 11) {
    pintar(contexto, '#4b352b', CENTRO.x + desvio + 1, base - 64, 8, 64);
  }
  for (const altura of [14, 38]) {
    pintar(contexto, '#25232b', CENTRO.x - 44, base - altura, 88, 5);
    for (let desvio = -38; desvio < 44; desvio += 11) {
      pintar(contexto, '#8a8790', CENTRO.x + desvio, base - altura + 1, 2, 2);
    }
  }
  pintar(contexto, '#120e10', CENTRO.x - 1, base - 64, 2, 64);
  contexto.restore();
}

function recortarPorta(imagemDoMapa) {
  const largura = PORTA.largura * DENSIDADE;
  const altura = PORTA.altura * DENSIDADE;
  const x = PORTA.x * DENSIDADE - largura / 2;
  const y = TOPO_DA_ARENA + (PORTA.base - PORTA.altura) * DENSIDADE;
  const porta = criarCanvas(largura, altura);
  porta.getContext('2d').drawImage(imagemDoMapa, -x, -y);
  return porta;
}

function pintarColuna({ contexto, cores }, x) {
  const claro = ajustarBrilho(cores.parede, 1.12);
  const escuro = ajustarBrilho(cores.parede, 0.6);
  pintar(contexto, escuro, x - 15, 0, 30, BASE_DA_FACHADA);
  pintar(contexto, cores.parede, x - 13, 0, 24, BASE_DA_FACHADA);
  pintar(contexto, claro, x - 13, 0, 3, BASE_DA_FACHADA);
  pintar(contexto, claro, x - 18, BASE_DA_FACHADA - 12, 36, 8);

  // Estandarte rasgado atrás da tocha
  const topo = 6;
  const barra = BASE_DA_FACHADA - 22;
  formar(contexto, cores.estandarte, [
    [x - 11, topo],
    [x + 11, topo],
    [x + 11, barra],
    [x + 6, barra - 8],
    [x + 1, barra + 4],
    [x - 5, barra - 5],
    [x - 11, barra + 1],
  ]);
  pintar(contexto, ajustarBrilho(cores.estandarte, 1.5), x - 9, topo, 2, barra - topo - 6);

  // Suporte da tocha
  pintar(contexto, '#25232b', x - 2, BASE_DA_FACHADA - 44, 5, 20);
  pintar(contexto, '#4a4650', x - 5, BASE_DA_FACHADA - 46, 11, 5);
}

/** Vinheta: centro claro e cantos escuros guiam o olhar para a ação. */
function escurecerBordas({ contexto }) {
  const degrade = contexto.createRadialGradient(CENTRO.x, CENTRO.y, 260, CENTRO.x, CENTRO.y, 620);
  degrade.addColorStop(0, 'rgb(6 8 14 / 0%)');
  degrade.addColorStop(1, 'rgb(6 8 14 / 72%)');
  pintar(contexto, degrade, 0, 0, LARGURA, ALTURA);
}
