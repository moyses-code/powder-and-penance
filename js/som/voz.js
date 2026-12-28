/**
 * VOZ: um som tocando agora.
 *
 * Um efeito é a soma de poucas peças simples: tom, ruído, metal e corda. Por
 * exemplo, um tiro é um estalo de ruído mais um tom grave que cai depressa.
 * Os efeitos ficam em efeitos.js; aqui estão só as peças.
 *
 * Em todas elas:
 *   volume   de 0 a 1
 *   ataque   tempo até o volume máximo; quase 0 = pancada, alto = sopro
 *   duracao  tempo total até sumir
 *   atraso   quanto esperar antes de começar
 */

const SILENCIO = 0.0001; // a curva exponencial do navegador não aceita zero

/** Sorteia um valor perto de "centro". variar(100, 0.1) vai de 90 a 110. */
export function variar(centro, quanto) {
  return centro * (1 + (Math.random() * 2 - 1) * quanto);
}

export class Voz {
  /**
   * lado: -1 (esquerda) a 1 (direita). eco: quanto vai para o salão de pedra.
   */
  constructor(motor, { volume = 1, lado = 0, eco = 0.15, saida, saidaDoEco, quando } = {}) {
    this.motor = motor;
    this.contexto = motor.contexto;
    this.inicio = quando ?? motor.agora();
    this.fim = this.inicio;

    this.entrada = motor.criarVolume(volume);
    this.posicao = this.contexto.createStereoPanner();
    this.posicao.pan.value = lado;
    this.envioAoEco = motor.criarVolume(eco);
    this.entrada.connect(this.posicao).connect(saida ?? motor.efeitos);
    this.posicao.connect(this.envioAoEco).connect(saidaDoEco ?? motor.ecoDosEfeitos);
  }

  terminou() {
    return this.motor.agora() > this.fim + 0.05;
  }

  desligar() {
    this.posicao.disconnect();
    this.envioAoEco.disconnect();
  }

  /** Volume que sobe no ataque e depois some aos poucos. */
  criarEnvelope({ volume, ataque, duracao, comeco }) {
    const envelope = this.motor.criarVolume(0);
    envelope.gain.setValueAtTime(SILENCIO, comeco);
    envelope.gain.linearRampToValueAtTime(volume, comeco + ataque);
    envelope.gain.exponentialRampToValueAtTime(SILENCIO, comeco + Math.max(duracao, ataque + 0.01));
    envelope.connect(this.entrada);
    return envelope;
  }

  ligarFonte(fonte, comeco, duracao, ...argumentos) {
    fonte.start(comeco, ...argumentos);
    fonte.stop(comeco + duracao + 0.02);
    this.fim = Math.max(this.fim, comeco + duracao);
  }

  /** Onda pura. Se "ate" for definido, o tom desliza de "de" até ele. */
  tom({ de, ate = de, onda = 'sine', volume = 0.5, ataque = 0.002, duracao = 0.2, atraso = 0 }) {
    const comeco = this.inicio + atraso;
    const oscilador = this.contexto.createOscillator();
    oscilador.type = onda;
    oscilador.frequency.setValueAtTime(de, comeco);
    oscilador.frequency.exponentialRampToValueAtTime(ate, comeco + duracao);
    oscilador.connect(this.criarEnvelope({ volume, ataque, duracao, comeco }));
    this.ligarFonte(oscilador, comeco, duracao);
  }

  /**
   * Chiado passando por um filtro, que decide o caráter dele:
   *   lowpass   deixa o grave: pancada, terra
   *   bandpass  deixa uma faixa: vento, sopro
   *   highpass  deixa o agudo: faísca, estalo
   */
  ruido({
    de,
    ate = de,
    filtro = 'bandpass',
    foco = 1,
    volume = 0.5,
    ataque = 0.002,
    duracao = 0.2,
    atraso = 0,
  }) {
    // Uma faixa estreita deixa passar pouco som; isto devolve o volume perdido.
    const compensacao = filtro === 'bandpass' ? 2 * Math.sqrt(foco) : 1;
    const comeco = this.inicio + atraso;
    const fonte = this.contexto.createBufferSource();
    fonte.buffer = this.motor.ruido;
    fonte.loop = true;

    const passagem = this.contexto.createBiquadFilter();
    passagem.type = filtro;
    passagem.Q.value = foco;
    passagem.frequency.setValueAtTime(de, comeco);
    passagem.frequency.exponentialRampToValueAtTime(ate, comeco + duracao);

    const envelope = this.criarEnvelope({ volume: volume * compensacao, ataque, duracao, comeco });
    fonte.connect(passagem).connect(envelope);
    // Começa em um ponto sorteado do chiado, para nunca ser o mesmo pedaço.
    this.ligarFonte(fonte, comeco, duracao, Math.random() * 1.5);
  }

  /**
   * Sinos, lâminas e correntes vibram em várias frequências sem relação simples
   * entre si. Essa mistura é o que o ouvido reconhece como metal.
   */
  metal({ de, parciais = PARCIAIS.LAMINA, volume = 0.3, duracao = 0.6, atraso = 0 }) {
    for (const [razao, forca, permanencia] of parciais) {
      this.tom({
        de: de * razao * variar(1, 0.006),
        volume: volume * forca,
        duracao: duracao * permanencia,
        atraso,
      });
    }
  }

  /** Corda dedilhada, como a do alaúde. */
  corda({ de, volume = 0.4, duracao = 1.6, brilho = 0.5, atraso = 0 }) {
    const comeco = this.inicio + atraso;
    const fonte = this.contexto.createBufferSource();
    fonte.buffer = criarCorda(this.motor, de, brilho);
    const envelope = this.motor.criarVolume(volume);
    envelope.gain.setValueAtTime(volume, comeco + duracao * 0.6);
    envelope.gain.linearRampToValueAtTime(0, comeco + duracao);
    fonte.connect(envelope).connect(this.entrada);
    this.ligarFonte(fonte, comeco, duracao);
  }
}

/** Cada linha: [quantas vezes a frequência base, volume, duração], de 0 a 1. */
export const PARCIAIS = {
  LAMINA: [
    [1, 0.6, 0.8],
    [2.76, 0.45, 0.6],
    [5.4, 0.22, 0.35],
  ],
  SINO: [
    [0.5, 0.5, 1],
    [1, 0.6, 0.8],
    [1.19, 0.4, 0.7],
    [1.5, 0.2, 0.5],
    [2, 0.3, 0.45],
    [2.74, 0.12, 0.25],
  ],
};

/* ==================== CORDA ==================== */

const cordasProntas = new Map(); // calcular uma vez e reaproveitar

/**
 * Método de Karplus-Strong: um chiado muito curto fica girando em um laço do
 * tamanho da nota e perde um pouco de agudo a cada volta, como a corda real.
 */
function criarCorda({ contexto }, frequencia, brilho) {
  const DURACAO = 2.6;
  const { sampleRate } = contexto;
  const VERSOES = 3; // três gravações de cada nota, para não soar igual
  const versao = Math.floor(Math.random() * VERSOES);
  const chave = `${sampleRate}|${frequencia.toFixed(1)}|${brilho}|${versao}`;
  if (cordasProntas.has(chave)) return cordasProntas.get(chave);

  const total = Math.floor(sampleRate * DURACAO);
  const corda = contexto.createBuffer(1, total, sampleRate);
  const amostras = corda.getChannelData(0);
  const volta = sampleRate / frequencia; // amostras em uma vibração completa
  const tamanho = Math.floor(volta - 0.5);
  const sobra = volta - 0.5 - tamanho; // fração que mantém a afinação exata

  // O dedo puxa a corda: chiado suavizado conforme o brilho.
  let anterior = 0;
  for (let i = 0; i <= tamanho; i++) {
    anterior = anterior * (1 - brilho) + (Math.random() * 2 - 1) * brilho;
    amostras[i] = anterior;
  }
  // Sem isto o chiado pode pender para um lado, e isso vira um ronco no grave.
  const media =
    amostras.slice(0, tamanho + 1).reduce((soma, valor) => soma + valor) / (tamanho + 1);
  for (let i = 0; i <= tamanho; i++) amostras[i] -= media;

  const PERDA = 0.996;
  for (let i = tamanho + 2; i < total; i++) {
    const a = amostras[i - tamanho];
    const b = amostras[i - tamanho - 1];
    const c = amostras[i - tamanho - 2] ?? 0;
    const atual = (a + b) / 2;
    const seguinte = (b + c) / 2;
    amostras[i] = (atual * (1 - sobra) + seguinte * sobra) * PERDA;
  }
  nivelar(amostras);
  cordasProntas.set(chave, corda);
  return corda;
}

/** Faz o ponto mais alto valer 1, para toda corda ter o mesmo volume. */
function nivelar(amostras) {
  let maior = 0;
  for (const amostra of amostras) maior = Math.max(maior, Math.abs(amostra));
  for (let i = 0; i < amostras.length; i++) amostras[i] /= maior || 1;
}
