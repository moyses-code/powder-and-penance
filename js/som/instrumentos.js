/**
 * INSTRUMENTOS: como cada um toca uma nota da música.
 *
 * Todos recebem { de, quando, duracao, volume }: frequência em Hz, momento
 * exato em que a nota começa, quanto ela dura e a força.
 */

import { PARCIAIS, Voz, variar } from './voz.js';

export class Instrumentos {
  /** "camadas" diz para qual volume cada instrumento vai (ver musica.js). */
  constructor(motor, camadas) {
    this.motor = motor;
    this.camadas = camadas;
    this.vozes = new Set();
  }

  /** Desliga as notas que já acabaram. */
  limpar() {
    for (const voz of this.vozes) {
      if (!voz.terminou()) continue;
      voz.desligar();
      this.vozes.delete(voz);
    }
  }

  /** Some com o que ainda soa. Na troca de tema, evita dois tons brigando. */
  silenciar() {
    const agora = this.motor.agora();
    for (const { entrada } of this.vozes) entrada.gain.setTargetAtTime(0, agora, 0.3);
  }

  criarVoz(camada, quando, { volume = 1, lado = 0 } = {}) {
    const destino = this.camadas[camada];
    // O eco da música já é feito na mesa de som, então aqui ele fica em zero.
    const voz = new Voz(this.motor, { volume, lado, eco: 0, saida: destino, quando });
    this.vozes.add(voz);
    return voz;
  }

  /* ---------- Solistas ---------- */

  alaude({ de, quando, duracao, volume }) {
    const voz = this.criarVoz('solista', quando, { volume, lado: -0.25 });
    voz.corda({ de, volume: 1.2, duracao: Math.min(2.4, duracao + 1), brilho: 0.4 });
  }

  harpa({ de, quando, duracao, volume }) {
    const voz = this.criarVoz('solista', quando, { volume, lado: 0.25 });
    voz.corda({ de, volume: 1, duracao: Math.min(2.5, duracao + 1.6), brilho: 0.22 });
    voz.tom({ de, volume: 0.2, ataque: 0.01, duracao: 1.2 });
  }

  /** Flauta de madeira: tom simples, ar passando e um tremor que cresce. */
  flauta({ de, quando, duracao, volume }) {
    const voz = this.criarVoz('solista', quando, { volume: volume * 0.32, lado: 0.2 });
    this.soprar(voz, { de, onda: 'triangle', duracao, corte: de * 3.5, tremor: 0.007 });
    voz.ruido({ de: de * 2, foco: 6, volume: 0.09, ataque: 0.05, duracao: duracao * 0.9 });
  }

  /** Viela de arco, parente antiga do violino: rouca e escura. */
  viela({ de, quando, duracao, volume }) {
    const voz = this.criarVoz('solista', quando, { volume: volume * 0.32, lado: -0.2 });
    this.soprar(voz, { de, onda: 'sawtooth', duracao, corte: 1300, tremor: 0.006 });
    this.soprar(voz, { de: de * 1.004, onda: 'sawtooth', duracao, corte: 900, tremor: 0.004 });
  }

  /** Nota sustentada, com entrada suave e tremor (vibrato) só depois de firmar. */
  soprar(voz, { de, onda, duracao, corte, tremor }) {
    const { contexto } = this.motor;
    const { inicio } = voz;
    const fim = inicio + duracao;

    const oscilador = contexto.createOscillator();
    oscilador.type = onda;
    oscilador.frequency.value = de;

    const balanco = contexto.createOscillator();
    balanco.frequency.value = variar(4.8, 0.1);
    const forcaDoBalanco = this.motor.criarVolume(0);
    forcaDoBalanco.gain.setValueAtTime(0, inicio + duracao * 0.3);
    forcaDoBalanco.gain.linearRampToValueAtTime(de * tremor, inicio + duracao * 0.7);
    balanco.connect(forcaDoBalanco).connect(oscilador.frequency);

    const filtro = contexto.createBiquadFilter();
    filtro.type = 'lowpass';
    filtro.frequency.value = corte;

    const envelope = this.motor.criarVolume(0);
    const entrada = Math.min(0.12, duracao * 0.3);
    envelope.gain.setValueAtTime(0, inicio);
    envelope.gain.linearRampToValueAtTime(0.5, inicio + entrada);
    envelope.gain.setValueAtTime(0.5, fim - duracao * 0.3);
    envelope.gain.linearRampToValueAtTime(0, fim);

    oscilador.connect(filtro).connect(envelope).connect(voz.entrada);
    voz.ligarFonte(oscilador, inicio, duracao);
    voz.ligarFonte(balanco, inicio, duracao);
  }

  /* ---------- Acompanhamento ---------- */

  /**
   * Coro distante cantando "ô". A voz humana reforça certas faixas de
   * frequência (os formantes); filtrar uma onda nelas é o que lembra gente.
   */
  coro({ de, quando, duracao, volume }) {
    const { contexto } = this.motor;
    const voz = this.criarVoz('coro', quando, {
      volume,
      lado: variar(0, 1) + (Math.random() - 0.5),
    });
    const fim = quando + duracao;

    const envelope = this.motor.criarVolume(0);
    envelope.gain.setValueAtTime(0, quando);
    envelope.gain.linearRampToValueAtTime(1, quando + duracao * 0.4);
    envelope.gain.setValueAtTime(1, quando + duracao * 0.6);
    envelope.gain.linearRampToValueAtTime(0, fim);
    envelope.connect(voz.entrada);

    const FORMANTES = [
      [400, 0.9],
      [760, 0.4],
      [2400, 0.05],
    ];
    const filtros = FORMANTES.map(([frequencia, forca]) => {
      const filtro = contexto.createBiquadFilter();
      filtro.type = 'bandpass';
      filtro.frequency.value = frequencia;
      filtro.Q.value = 4;
      filtro.connect(this.motor.criarVolumeLigado(forca, envelope));
      return filtro;
    });

    // Três cantores um pouco desafinados entre si.
    for (const desvio of [0.996, 1, 1.0045]) {
      const cantor = contexto.createOscillator();
      cantor.type = 'sawtooth';
      cantor.frequency.value = de * desvio;
      filtros.forEach((filtro) => cantor.connect(filtro));
      voz.ligarFonte(cantor, quando, duracao);
    }
  }

  /** Cordas graves em notas curtas, que empurram a luta para a frente. */
  cordasGraves({ de, quando, duracao, volume }) {
    const { contexto } = this.motor;
    const voz = this.criarVoz('cordasGraves', quando, { volume, lado: 0.1 });
    const filtro = contexto.createBiquadFilter();
    filtro.type = 'lowpass';
    filtro.frequency.setValueAtTime(variar(750, 0.15), quando);
    filtro.frequency.exponentialRampToValueAtTime(220, quando + duracao);
    const envelope = voz.criarEnvelope({ volume: 0.5, ataque: 0.025, duracao, comeco: quando });
    filtro.connect(envelope);
    for (const desvio of [0.997, 1.003]) {
      const arco = contexto.createOscillator();
      arco.type = 'sawtooth';
      arco.frequency.value = de * desvio;
      arco.connect(filtro);
      voz.ligarFonte(arco, quando, duracao);
    }
  }

  /** Tambor de pele. No centro é grave; na borda é seco e mais agudo. */
  tambor({ quando, volume, naBorda = false }) {
    const voz = this.criarVoz('tambores', quando, { volume, lado: naBorda ? 0.3 : -0.1 });
    if (naBorda) {
      voz.ruido({ de: variar(650, 0.15), foco: 2, volume: 0.5, duracao: 0.07 });
      voz.tom({ de: variar(190, 0.05), ate: 150, volume: 0.3, duracao: 0.1 });
      return;
    }
    voz.tom({ de: variar(104, 0.05), ate: 52, volume: 0.9, duracao: 0.42 });
    voz.ruido({ de: 380, ate: 120, filtro: 'lowpass', volume: 0.35, duracao: 0.09 });
  }

  sinoDistante({ de, quando, volume }) {
    const voz = this.criarVoz('sino', quando, { volume, lado: 0.4 });
    voz.metal({ de, parciais: PARCIAIS.SINO, volume: 0.4, duracao: 5 });
  }
}
