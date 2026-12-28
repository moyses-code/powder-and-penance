/**
 * DESENHO DAS HABILIDADES
 *
 * Cada habilidade pode ter duas partes, chamadas em momentos diferentes pelo
 * renderizador:
 *  - no chão: antes dos personagens, então eles passam por cima
 *  - no ar: depois da escuridão, então brilha mesmo longe das tochas
 *
 * Nenhuma usa laranja: no jogo, laranja é o que machuca o jogador. O dourado do
 * Passo Relâmpago é bem mais amarelo, para não se confundir com ele.
 */

import { DURACAO_DO_RAIO } from '../jogo.js';
import { desenharBrilho } from './atmosfera.js';
import { circulo, formar, pintar } from './pincel.js';

const VOLTA_COMPLETA = Math.PI * 2;

const CORES = {
  corda: '#d8b27a',
  cordaEscura: '#6e4d2c',
  lamina: '#e9eef2',
  brilhoDaLamina: '#c8505a',
  raio: '#fffdf0',
  ouro: '#ffd23f',
  brilhoDoRaio: '#ffb800',
  vazio: '#07040f',
  roxo: '#8f5cff',
  roxoClaro: '#d9b8ff',
  verde: '#c9e29a',
  flecha: '#f3ead0',
};

/* ==================== CAMADA DO CHÃO ==================== */

/** Desenha a zona se ela for de uma habilidade. */
export function desenharZonaDaHabilidade(contexto, zona) {
  if (zona.tipo === 'buracoNegro') desenharBuracoNegro(contexto, zona);
  if (zona.tipo === 'chuvaDeFlechas') desenharFlechasNoChao(contexto, zona);
}

/** Círculo que mostra ao Archer onde a chuva vai cair. */
export function desenharAlvoDaChuva(contexto, { alvo, dados, tempoRestante }) {
  const progresso = 1 - tempoRestante / dados.tempoDePreparo;
  contexto.save();
  tracarAreaDaChuva(contexto, alvo, dados.raio, 0.35 + 0.35 * progresso);
  // Anel que se fecha até o disparo.
  contexto.beginPath();
  contexto.arc(alvo.x, alvo.y, dados.raio * (1 - progresso), 0, VOLTA_COMPLETA);
  contexto.stroke();
  contexto.restore();
}

function tracarAreaDaChuva(contexto, { x, y }, raio, opacidade) {
  contexto.strokeStyle = CORES.verde;
  contexto.lineWidth = 1.5;
  contexto.globalAlpha = opacidade * 0.25;
  circulo(contexto, CORES.verde, x, y, raio);
  contexto.globalAlpha = opacidade;
  contexto.beginPath();
  contexto.arc(x, y, raio, 0, VOLTA_COMPLETA);
  contexto.stroke();
}

/** Flechas fincadas, com a ponta enterrada. */
function desenharFlechasNoChao(contexto, chuva) {
  const { rajadas, tempo, duracao } = chuva;
  const forca = Math.min(1, (duracao - tempo) / 0.35);
  contexto.save();
  tracarAreaDaChuva(contexto, chuva, chuva.raio, 0.6 * forca);

  contexto.globalAlpha = forca;
  for (const { momento, flechas } of rajadas) {
    for (const { x, y, atraso } of flechas) {
      if (tempo < momento + atraso) continue;
      pintar(contexto, 'rgb(0 0 0 / 45%)', x - 2, y, 4, 1.5); // sombra
      pintar(contexto, CORES.flecha, x - 0.5, y - 9, 1, 9);
      pintar(contexto, '#d0404a', x - 1.5, y - 11, 3, 3); // penas
    }
  }
  contexto.restore();
}

/**
 * Centro sem luz, braços de poeira que giram e um anel até onde vai a lentidão.
 */
function desenharBuracoNegro(contexto, { x, y, raio, duracao, tempoRestante }) {
  const tempo = duracao - tempoRestante;
  const abertura = calcularAbertura(tempo, tempoRestante);
  const giro = tempo * 2.6;

  contexto.save();
  contexto.translate(x, y);
  contexto.scale(abertura, abertura);

  // O chão escurece aos poucos até o centro.
  const sombra = contexto.createRadialGradient(0, 0, 0, 0, 0, raio);
  sombra.addColorStop(0, 'rgb(7 4 15 / 95%)');
  sombra.addColorStop(0.35, 'rgb(28 12 58 / 75%)');
  sombra.addColorStop(1, 'rgb(48 22 96 / 0%)');
  contexto.fillStyle = sombra;
  contexto.beginPath();
  contexto.arc(0, 0, raio, 0, VOLTA_COMPLETA);
  contexto.fill();

  tracarBracosDaEspiral(contexto, raio, giro, CORES.roxo, 2.5, 0.55);

  contexto.globalAlpha = 0.5;
  contexto.strokeStyle = CORES.roxo;
  contexto.lineWidth = 1;
  contexto.setLineDash([5, 7]);
  contexto.lineDashOffset = -tempo * 24;
  contexto.beginPath();
  contexto.arc(0, 0, raio, 0, VOLTA_COMPLETA);
  contexto.stroke();
  contexto.restore();
}

/** Abre rápido no começo e se fecha no fim. */
function calcularAbertura(tempo, tempoRestante) {
  return Math.max(0, Math.min(1, tempo / 0.25, tempoRestante / 0.3));
}

/** Curvas que se fecham em direção ao centro, como água em um ralo. */
function tracarBracosDaEspiral(contexto, raio, giro, cor, espessura, opacidade) {
  const BRACOS = 5;
  const PONTOS = 14;
  contexto.strokeStyle = cor;
  contexto.lineWidth = espessura;
  contexto.globalAlpha = opacidade;
  for (let braco = 0; braco < BRACOS; braco++) {
    const inicio = giro + (braco * VOLTA_COMPLETA) / BRACOS;
    contexto.beginPath();
    for (let i = 0; i <= PONTOS; i++) {
      const avanco = i / PONTOS; // 0 = borda, 1 = centro
      const distancia = raio * (0.92 - 0.72 * avanco);
      const angulo = inicio + avanco * 2.2;
      contexto.lineTo(Math.cos(angulo) * distancia, Math.sin(angulo) * distancia);
    }
    contexto.stroke();
  }
}

/* ==================== CAMADA DO AR ==================== */

export function desenharBrilhoDaZona(contexto, zona) {
  if (zona.tipo === 'buracoNegro') desenharCentroDoBuraco(contexto, zona);
  if (zona.tipo === 'chuvaDeFlechas') desenharFlechasCaindo(contexto, zona);
}

/** Disco preto com a borda acesa, por cima da escuridão do mapa. */
function desenharCentroDoBuraco(contexto, { x, y, raio, duracao, tempoRestante }) {
  const tempo = duracao - tempoRestante;
  const abertura = calcularAbertura(tempo, tempoRestante);
  if (abertura === 0) return;
  desenharBrilho(contexto, CORES.roxo, x, y, raio * 0.95 * abertura, 0.55);

  contexto.save();
  contexto.translate(x, y);
  contexto.scale(abertura, abertura);
  tracarBracosDaEspiral(contexto, raio * 0.6, tempo * 4.4, CORES.roxoClaro, 1, 0.7);

  contexto.globalAlpha = 1;
  const pulso = Math.sin(tempo * 9) * 0.6;
  circulo(contexto, CORES.roxoClaro, 0, 0, 10.5 + pulso);
  circulo(contexto, CORES.roxo, 0, 0, 9.5 + pulso);
  circulo(contexto, CORES.vazio, 0, 0, 8.5);
  contexto.restore();
}

function desenharFlechasCaindo(contexto, { rajadas, tempo }) {
  const DURACAO_DA_QUEDA = 0.2;
  const ALTURA_INICIAL = 170;
  contexto.save();
  for (const { momento, flechas } of rajadas) {
    for (const { x, y, atraso } of flechas) {
      const falta = momento + atraso - tempo;
      if (falta <= 0 || falta > DURACAO_DA_QUEDA) continue;
      const altura = (falta / DURACAO_DA_QUEDA) * ALTURA_INICIAL;
      contexto.globalAlpha = 0.35;
      pintar(contexto, CORES.verde, x - 0.5, y - altura - 34, 1, 24); // rastro
      contexto.globalAlpha = 1;
      pintar(contexto, CORES.flecha, x - 0.5, y - altura - 12, 1.5, 12);
      pintar(contexto, '#ffffff', x - 1, y - altura - 2, 2.5, 3); // ponta
    }
  }
  contexto.restore();
}

/** O que aparece em volta do jogador enquanto a habilidade o ocupa. */
export function desenharHabilidadeEmUso(contexto, jogador, tempo) {
  const habilidade = jogador.habilidadeEmUso;
  if (habilidade?.tipo === 'laco') desenharLaco(contexto, jogador, habilidade);
  if (habilidade?.tipo === 'giro') desenharRastroDoGiro(contexto, jogador, habilidade);
  if (habilidade?.tipo === 'preparoDaChuva') desenharMiraNoCeu(contexto, jogador, habilidade);
  if (habilidade?.tipo === 'passoRelampago') {
    desenharBrilho(contexto, CORES.brilhoDoRaio, jogador.x, jogador.y - 4, 28, 0.45);
    desenharFaiscas(contexto, jogador, tempo);
    if (habilidade.alvo) desenharMarcaDoAlvo(contexto, jogador, habilidade.alvo);
  }
}

/** Corda trançada: frouxa enquanto voa, esticada quando prende. */
function desenharLaco(contexto, jogador, { ponta, angulo, estaPreso }) {
  const mao = { x: jogador.x + Math.cos(angulo) * 5, y: jogador.y - 2 + Math.sin(angulo) * 5 };
  const comprimento = Math.hypot(ponta.x - mao.x, ponta.y - mao.y);
  const PASSO = 2;
  const amplitude = estaPreso ? 0 : 3;

  contexto.save();
  contexto.translate(mao.x, mao.y);
  contexto.rotate(Math.atan2(ponta.y - mao.y, ponta.x - mao.x));
  for (let distancia = 0; distancia < comprimento; distancia += PASSO) {
    const ondulacao = Math.sin(distancia * 0.16) * amplitude * (1 - distancia / comprimento);
    pintar(contexto, CORES.cordaEscura, distancia, ondulacao - 1.5, PASSO, 3);
    const cor = (distancia / PASSO) % 2 === 0 ? CORES.corda : '#a87f4c'; // fios trançados
    pintar(contexto, cor, distancia, ondulacao - 0.5, PASSO, 1.5);
  }

  // Aro na ponta
  for (const [cor, espessura] of [
    [CORES.cordaEscura, 3.5],
    [CORES.corda, 1.5],
  ]) {
    contexto.strokeStyle = cor;
    contexto.lineWidth = espessura;
    contexto.beginPath();
    contexto.ellipse(
      comprimento - 2,
      0,
      estaPreso ? 4 : 7,
      estaPreso ? 5 : 4.5,
      0,
      0,
      VOLTA_COMPLETA,
    );
    contexto.stroke();
  }
  contexto.restore();
}

/** Faixa curva atrás da lâmina, mais fraca quanto mais antiga. */
function desenharRastroDoGiro(contexto, jogador, { angulo, tempoRestante }) {
  const FATIAS = 16;
  const ABERTURA_DO_RASTRO = 4.4;
  const raio = jogador.alcanceDoGolpe;
  const forca = Math.min(1, tempoRestante / 0.3);

  contexto.save();
  contexto.translate(jogador.x, jogador.y - 1);
  for (let i = 0; i < FATIAS; i++) {
    const fim = angulo - (i * ABERTURA_DO_RASTRO) / FATIAS;
    const inicio = fim - ABERTURA_DO_RASTRO / FATIAS;
    contexto.globalAlpha = 0.5 * forca * (1 - i / FATIAS) ** 1.5;
    contexto.fillStyle = i < 3 ? CORES.lamina : CORES.brilhoDaLamina;
    contexto.beginPath();
    contexto.arc(0, 0, raio, inicio, fim);
    contexto.arc(0, 0, raio * 0.55, fim, inicio, true);
    contexto.fill();
  }
  // Linha do alcance, para saber até onde o machado chega.
  contexto.globalAlpha = 0.4 * forca;
  contexto.strokeStyle = CORES.lamina;
  contexto.lineWidth = 1;
  contexto.beginPath();
  contexto.arc(0, 0, raio, 0, VOLTA_COMPLETA);
  contexto.stroke();
  contexto.restore();
}

/** Luz que cresce na ponta da flecha apontada para cima. */
function desenharMiraNoCeu(contexto, jogador, { dados, tempoRestante }) {
  const progresso = 1 - tempoRestante / dados.tempoDePreparo;
  const y = jogador.y - 18;
  desenharBrilho(contexto, CORES.verde, jogador.x, y, 8 + 18 * progresso, 0.9);
  circulo(contexto, '#ffffff', jogador.x, y, 1 + 1.5 * progresso);
}

/** Pequenas descargas em volta do corpo. */
function desenharFaiscas(contexto, { x, y }, tempo) {
  for (let i = 0; i < 4; i++) {
    const angulo = Math.floor(tempo * 18) * 1.7 + (i * VOLTA_COMPLETA) / 4;
    const inicio = { x: x + Math.cos(angulo) * 7, y: y - 5 + Math.sin(angulo) * 9 };
    const fim = { x: x + Math.cos(angulo) * 15, y: y - 5 + Math.sin(angulo) * 17 };
    tracarRaio(contexto, inicio, fim, {
      semente: i + Math.floor(tempo * 18),
      desvio: 3,
      espessura: 0.8,
    });
  }
}

/* ==================== PASSO RELÂMPAGO ==================== */

/** Mostra em quem será o próximo golpe, para o jogador poder trocar com a mira. */
function desenharMarcaDoAlvo(contexto, jogador, { x, y }) {
  contexto.save();
  contexto.strokeStyle = CORES.ouro;
  contexto.lineWidth = 1;
  contexto.globalAlpha = 0.45;
  contexto.setLineDash([3, 4]);
  contexto.beginPath();
  contexto.moveTo(jogador.x, jogador.y);
  contexto.lineTo(x, y);
  contexto.stroke();

  // Quatro cantos em volta do alvo
  const METADE = 13;
  const PONTA = 5;
  contexto.setLineDash([]);
  contexto.globalAlpha = 1;
  contexto.lineWidth = 1.5;
  for (const [ladoX, ladoY] of [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ]) {
    const cantoX = x + ladoX * METADE;
    const cantoY = y - 5 + ladoY * METADE;
    contexto.beginPath();
    contexto.moveTo(cantoX - ladoX * PONTA, cantoY);
    contexto.lineTo(cantoX, cantoY);
    contexto.lineTo(cantoX, cantoY - ladoY * PONTA);
    contexto.stroke();
  }
  contexto.restore();
}

/** Círculo fraco no chão que mostra até onde vai o próximo salto. */
export function desenharAlcanceDoSalto(contexto, { x, y, habilidadeEmUso }) {
  const { alcanceDoSalto } = habilidadeEmUso.dados;
  contexto.save();
  contexto.globalAlpha = 0.07;
  circulo(contexto, CORES.ouro, x, y, alcanceDoSalto);
  contexto.globalAlpha = 0.5;
  contexto.strokeStyle = CORES.ouro;
  contexto.lineWidth = 1;
  contexto.beginPath();
  contexto.arc(x, y, alcanceDoSalto, 0, VOLTA_COMPLETA);
  contexto.stroke();
  contexto.restore();
}

/** Véu escuro que mostra que o mundo está em câmera lenta. */
export function desenharCameraLenta(contexto, area) {
  // Escurece o mapa e faz o dourado se destacar.
  pintar(contexto, 'rgb(16 10 4 / 48%)', area.x, area.y, area.largura, area.altura);
}

/** Caminho de cada salto, que se apaga em seguida. */
export function desenharRaio(contexto, { origem, destino, tempoRestante }) {
  const forca = tempoRestante / DURACAO_DO_RAIO;
  const semente = Math.floor(tempoRestante * 24); // muda de forma algumas vezes
  const ALTURA_DO_PEITO = 4;
  const inicio = { x: origem.x, y: origem.y - ALTURA_DO_PEITO };
  const fim = { x: destino.x, y: destino.y - ALTURA_DO_PEITO };

  contexto.save();
  desenharBrilho(contexto, CORES.brilhoDoRaio, fim.x, fim.y, 26, forca * 0.45);
  contexto.globalAlpha = forca;
  const pontos = tracarRaio(contexto, inicio, fim, { semente, desvio: 10, espessura: 1.6 });
  tracarRamos(contexto, pontos, semente);
  contexto.restore();
}

/** Galhos curtos que saem do raio, como em um relâmpago de verdade. */
function tracarRamos(contexto, pontos, semente) {
  for (let i = 1; i < pontos.length - 1; i++) {
    const anterior = pontos[i - 1];
    const ponto = pontos[i];
    const lado = sortearFixo(semente + i) < 0 ? -1 : 1;
    const angulo = Math.atan2(ponto.y - anterior.y, ponto.x - anterior.x) + lado * 0.6;
    const comprimento = 13 + sortearFixo(semente + i * 3) * 6;
    const ponta = {
      x: ponto.x + Math.cos(angulo) * comprimento,
      y: ponto.y + Math.sin(angulo) * comprimento,
    };
    tracarRaio(contexto, ponto, ponta, { semente: semente + i, desvio: 3, espessura: 0.8 });
  }
}

/** Linha quebrada entre dois pontos: contorno dourado e miolo quase branco. */
function tracarRaio(contexto, origem, destino, { semente, desvio, espessura }) {
  const COMPRIMENTO_DO_TRECHO = 13;
  const distanciaX = destino.x - origem.x;
  const distanciaY = destino.y - origem.y;
  const comprimento = Math.hypot(distanciaX, distanciaY) || 1;
  const trechos = Math.max(2, Math.round(comprimento / COMPRIMENTO_DO_TRECHO));

  const pontos = Array.from({ length: trechos + 1 }, (_, i) => {
    const ehPonta = i === 0 || i === trechos;
    const afastamento = ehPonta ? 0 : sortearFixo(semente * 7 + i) * desvio;
    // Trechos de tamanhos diferentes, para não parecer um zigue-zague regular.
    const avanco = ehPonta ? i / trechos : (i + sortearFixo(semente + i * 5) * 0.35) / trechos;
    return {
      x: origem.x + distanciaX * avanco - (distanciaY / comprimento) * afastamento,
      y: origem.y + distanciaY * avanco + (distanciaX / comprimento) * afastamento,
    };
  });

  for (const [cor, largura] of [
    [CORES.brilhoDoRaio, espessura + 2.5],
    [CORES.ouro, espessura + 1],
    [CORES.raio, espessura * 0.6],
  ]) {
    contexto.strokeStyle = cor;
    contexto.lineWidth = largura;
    contexto.beginPath();
    pontos.forEach(({ x, y }) => contexto.lineTo(x, y));
    contexto.stroke();
  }
  return pontos;
}

/** De -1 a 1. Parece sorteio, mas o mesmo número dá sempre o mesmo resultado. */
function sortearFixo(numero) {
  const valor = Math.sin(numero * 127.1 + 11.7) * 43758.5453;
  return (valor - Math.floor(valor)) * 2 - 1;
}

/** Estrelas de quem foi derrubado pelo laço. */
export function desenharTontura(contexto, { x, y }, tempo) {
  for (let i = 0; i < 3; i++) {
    const angulo = tempo * 6 + (i * VOLTA_COMPLETA) / 3;
    const centroX = x + Math.cos(angulo) * 8;
    const centroY = y - 7 + Math.sin(angulo) * 3;
    formar(contexto, '#fff1c4', [
      [centroX, centroY - 2],
      [centroX + 2, centroY],
      [centroX, centroY + 2],
      [centroX - 2, centroY],
    ]);
  }
}
