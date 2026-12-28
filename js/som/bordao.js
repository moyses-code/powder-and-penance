/**
 * BORDÃO: a nota grave e contínua que sustenta a música, como a da viela de
 * roda e da gaita de foles. São três notas (tônica, quinta e oitava) cujo
 * volume e brilho sobem e descem em ritmos diferentes, então ela nunca para no
 * mesmo ponto.
 */

import { calcularNota } from './temas.js';

const NOTAS = [
  { grau: 0, oitava: 0, volume: 0.42, ciclo: 19 },
  { grau: 4, oitava: 0, volume: 0.26, ciclo: 27 },
  { grau: 0, oitava: 1, volume: 0.16, ciclo: 34 },
];

export class Bordao {
  constructor(motor, saida) {
    this.motor = motor;
    this.cordas = NOTAS.map((nota) => this.criarCorda(nota, saida));
  }

  criarCorda({ volume, ciclo }, saida) {
    const { contexto } = this.motor;
    const filtro = contexto.createBiquadFilter();
    filtro.type = 'lowpass';
    filtro.frequency.value = 330;
    const volumeDaCorda = this.motor.criarVolumeLigado(volume, saida);
    filtro.connect(volumeDaCorda);

    // "ciclo" é o tempo, em segundos, de cada subida e descida.
    this.balancar(volumeDaCorda.gain, volume * 0.5, ciclo);
    this.balancar(filtro.frequency, 130, ciclo * 0.7);

    // Dois osciladores quase iguais dão corpo, como duas cordas juntas.
    return [0.998, 1.002].map((desvio) => {
      const oscilador = contexto.createOscillator();
      oscilador.type = 'sawtooth';
      oscilador.connect(filtro);
      oscilador.start();
      return { oscilador, desvio };
    });
  }

  balancar(parametro, quanto, ciclo) {
    const onda = this.motor.contexto.createOscillator();
    onda.frequency.value = 1 / ciclo;
    onda.connect(this.motor.criarVolumeLigado(quanto, parametro));
    onda.start();
  }

  /** Muda para a tônica do tema, deslizando. */
  afinar(tema) {
    const agora = this.motor.agora();
    this.cordas.forEach((osciladores, i) => {
      const frequencia = calcularNota(tema, NOTAS[i].grau, NOTAS[i].oitava);
      for (const { oscilador, desvio } of osciladores) {
        oscilador.frequency.setTargetAtTime(frequencia * desvio, agora, 0.4);
      }
    });
  }
}
