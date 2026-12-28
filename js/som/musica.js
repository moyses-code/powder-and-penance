/**
 * MÚSICA: compõe a trilha enquanto se joga.
 *
 * Uma música gravada de dois minutos se repetiria dezenas de vezes em uma
 * partida longa. Por isso esta não é gravada: cada trecho é sorteado dentro
 * das regras do tema (ver temas.js), então nunca toca igual duas vezes.
 *
 * Três ideias evitam o cansaço:
 *  1. CAMADAS: a cada trecho de 8 compassos, instrumentos entram e saem.
 *  2. RESPIRO: de tempos em tempos quase tudo silencia por um trecho.
 *  3. TENSÃO: de 0 (calma) a 1 (perigo). Tambores e cordas graves só aparecem
 *     quando a luta aperta, e a melodia recua para dar espaço a eles.
 *
 * As notas são marcadas um pouco antes de tocar, com hora exata, porque o
 * ritmo dos quadros do jogo não é regular o bastante para música.
 */

import { Bordao } from './bordao.js';
import { Instrumentos } from './instrumentos.js';
import { comporFrase, variarFrase } from './melodia.js';
import { calcularNota, TEMAS } from './temas.js';

const COMPASSOS_POR_TRECHO = 8;
const COMPASSOS_POR_ACORDE = 2;
const ANTECEDENCIA = 0.35; // segundos
const SILENCIO = null; // pausa no desenho das cordas graves

const NOMES_DAS_CAMADAS = ['bordao', 'coro', 'solista', 'cordasGraves', 'tambores', 'sino'];

const sortear = (lista) => lista[Math.floor(Math.random() * lista.length)];
const acontece = (chance) => Math.random() < chance;

/** De 0 a 1 conforme "valor" vai de "inicio" a "fim". */
function graduar(valor, inicio, fim) {
  return Math.min(1, Math.max(0, (valor - inicio) / (fim - inicio)));
}

export class Musica {
  constructor(motor) {
    this.motor = motor;
    this.camadas = {};
    for (const nome of NOMES_DAS_CAMADAS) {
      this.camadas[nome] = motor.criarVolumeLigado(0, motor.musica);
    }
    this.instrumentos = new Instrumentos(motor, this.camadas);
    this.bordao = new Bordao(motor, this.camadas.bordao);

    this.tensao = 0;
    this.nomeDoTema = null;
    this.trocarTema('menu');
  }

  /** Recomeça a contagem no novo lugar. O volume geral cuida da transição. */
  trocarTema(nome) {
    if (this.nomeDoTema === nome) return;
    this.nomeDoTema = nome;
    this.tema = TEMAS[nome];
    this.fraseGuardada = null;
    this.trechosSemRespiro = 0;
    this.solistaTocouNoAnterior = false;
    this.batida = 0;
    this.momentoDaBatida = this.motor.agora() + 0.6;
    this.instrumentos.silenciar();
    this.bordao.afinar(this.tema);
    this.iniciarTrecho(this.momentoDaBatida);
  }

  /** Nota do tema atual, para os efeitos soarem dentro da música. */
  obterNota(grau, oitava) {
    return calcularNota(this.tema, grau, oitava);
  }

  atualizar(dt, tensaoDesejada) {
    // Sobe em poucos segundos e desce devagar: a calma volta aos poucos.
    const rapidez = tensaoDesejada > this.tensao ? 0.35 : 0.1;
    const diferenca = tensaoDesejada - this.tensao;
    this.tensao += Math.sign(diferenca) * Math.min(Math.abs(diferenca), rapidez * dt);
    this.ajustarCamadas();
    this.instrumentos.limpar();

    const agora = this.motor.agora();
    // Depois de uma pausa longa, segue de agora em vez de tocar tudo de uma vez.
    if (this.momentoDaBatida < agora) this.momentoDaBatida = agora + 0.05;

    const duracaoDaBatida = 60 / this.tema.andamento;
    while (this.momentoDaBatida < agora + ANTECEDENCIA) {
      this.tocarBatida(this.momentoDaBatida, duracaoDaBatida);
      this.momentoDaBatida += duracaoDaBatida;
      this.batida += 1;
    }
  }

  /** O quanto cada camada aparece depende do arranjo do trecho e da tensão. */
  ajustarCamadas() {
    const { arranjo, tensao } = this;
    this.niveis = {
      bordao: arranjo.respiro ? 0.03 : 0.04, // contínuo, então quase não se nota
      coro: arranjo.coro ? 0.1 + 0.05 * tensao : 0,
      solista: 1.1 - 0.45 * graduar(tensao, 0.4, 0.9),
      cordasGraves: arranjo.respiro || !arranjo.cordasGraves ? 0 : 0.65 * graduar(tensao, 0.4, 0.8),
      tambores: arranjo.respiro || !arranjo.tambores ? 0 : 0.95 * graduar(tensao, 0.15, 0.6),
      sino: 0.25,
    };
    for (const [nome, nivel] of Object.entries(this.niveis)) {
      this.camadas[nome].gain.setTargetAtTime(nivel, this.motor.agora(), 0.8);
    }
  }

  /* ==================== COMPOSIÇÃO ==================== */

  /** Escolhe quem toca nos próximos 8 compassos. */
  iniciarTrecho(quando) {
    // O respiro vem a cada 3 a 5 trechos, mas nunca no meio de um aperto.
    const podeRespirar = this.trechosSemRespiro >= 3 && this.tensao < 0.75;
    const respiro = podeRespirar && (acontece(0.5) || this.trechosSemRespiro >= 5);
    this.trechosSemRespiro = respiro ? 0 : this.trechosSemRespiro + 1;

    const temSolista = !respiro && acontece(this.solistaTocouNoAnterior ? 0.55 : 1);
    this.solistaTocouNoAnterior = temSolista;

    this.arranjo = {
      respiro,
      solista: temSolista,
      coro: respiro || !temSolista || acontece(0.4), // nunca fica só o bordão
      acordes: sortear(this.tema.acordes),
      ritmoDosTambores: this.criarRitmoDosTambores(),
      desenhoDasCordas: sortear([
        [0, 0, 4, 0],
        [0, SILENCIO, 0, 4],
        [0, SILENCIO, SILENCIO, 2],
        [0, 2, SILENCIO, 4],
        [0, SILENCIO, 4, SILENCIO],
      ]),
      ...this.sortearRitmo(),
    };
    if (acontece(0.35)) {
      const de = calcularNota(this.tema, sortear([0, 4]), 1);
      this.instrumentos.sinoDistante({ de, quando, volume: 0.8 });
    }
  }

  /** Em rodadas longas, tambores e cordas se revezam em vez de tocar sem parar. */
  sortearRitmo() {
    return sortear([
      { tambores: true, cordasGraves: true },
      { tambores: true, cordasGraves: true },
      { tambores: true, cordasGraves: false },
      { tambores: false, cordasGraves: true },
    ]);
  }

  /** Cada meia batida recebe a chance de soar e onde o tambor é tocado. */
  criarRitmoDosTambores() {
    const meiasBatidas = this.tema.batidas * 2;
    return Array.from({ length: meiasBatidas }, (_, i) => {
      if (i === 0) return { chance: 1, naBorda: false };
      const ehBatidaInteira = i % 2 === 0;
      return {
        chance: ehBatidaInteira ? sortear([0.35, 0.8]) : sortear([0, 0, 0.45]),
        naBorda: acontece(0.6),
      };
    });
  }

  tocarBatida(quando, duracaoDaBatida) {
    const { batidas } = this.tema;
    const batidaNoCompasso = this.batida % batidas;
    const compasso = Math.floor(this.batida / batidas) % COMPASSOS_POR_TRECHO;

    if (this.batida > 0 && batidaNoCompasso === 0 && compasso === 0) this.iniciarTrecho(quando);
    const acorde = this.arranjo.acordes[Math.floor(compasso / COMPASSOS_POR_ACORDE)];

    if (batidaNoCompasso === 0 && compasso % COMPASSOS_POR_ACORDE === 0) {
      const duracao = duracaoDaBatida * batidas * COMPASSOS_POR_ACORDE;
      if (this.arranjo.coro) this.tocarCoro(acorde, quando, duracao);
      // Uma frase a cada 4 compassos: metade melodia, metade silêncio.
      if (this.arranjo.solista && compasso % 4 === 0)
        this.tocarFrase(acorde, quando, duracaoDaBatida);
    }
    this.tocarTambores(batidaNoCompasso, quando, duracaoDaBatida);
    this.tocarCordasGraves(acorde, batidaNoCompasso, quando, duracaoDaBatida);
  }

  /** Quintas e oitavas vazias, como no canto medieval; a terça só às vezes. */
  tocarCoro(acorde, quando, duracao) {
    const graus = [acorde, acorde + 4];
    if (acontece(0.4)) graus.push(acorde + 2);
    if (this.tensao > 0.6) graus.push(acorde + 7);
    for (const grau of graus) {
      this.instrumentos.coro({
        de: calcularNota(this.tema, grau, 1),
        quando: quando + Math.random() * 0.15, // ninguém entra no mesmo instante
        duracao: duracao * 1.25, // passa por cima do acorde seguinte
        volume: 0.5,
      });
    }
  }

  tocarFrase(acorde, quando, duracaoDaBatida) {
    const batidasDaFrase = this.tema.batidas * COMPASSOS_POR_ACORDE;
    // Metade das vezes, muda a frase anterior em vez de criar outra: o ouvido
    // reconhece um parentesco, e a música não parece só notas soltas.
    this.fraseGuardada =
      this.fraseGuardada && acontece(0.5)
        ? variarFrase(this.fraseGuardada, acorde)
        : comporFrase(acorde, batidasDaFrase);

    const tocar = this.instrumentos[this.tema.solista].bind(this.instrumentos);
    for (const { grau, inicio, batidas, forca } of this.fraseGuardada) {
      tocar({
        de: calcularNota(this.tema, grau, 2),
        quando: quando + (inicio + Math.random() * 0.03) * duracaoDaBatida,
        duracao: batidas * duracaoDaBatida,
        volume: forca,
      });
    }
  }

  tocarTambores(batidaNoCompasso, quando, duracaoDaBatida) {
    if (this.niveis.tambores < 0.03) return;
    for (const metade of [0, 1]) {
      const { chance, naBorda } = this.arranjo.ritmoDosTambores[batidaNoCompasso * 2 + metade];
      // Com mais tensão, as batidas opcionais aparecem mais.
      if (!acontece(chance * (0.6 + 0.4 * this.tensao))) continue;
      const ehForte = batidaNoCompasso === 0 && metade === 0;
      this.instrumentos.tambor({
        quando: quando + metade * 0.5 * duracaoDaBatida,
        volume: (ehForte ? 0.9 : 0.5) * (0.8 + Math.random() * 0.3),
        naBorda,
      });
    }
  }

  tocarCordasGraves(acorde, batidaNoCompasso, quando, duracaoDaBatida) {
    if (this.niveis.cordasGraves < 0.03) return;
    for (const metade of [0, 1]) {
      const passo = this.arranjo.desenhoDasCordas[(batidaNoCompasso * 2 + metade) % 4];
      if (passo === SILENCIO) continue;
      this.instrumentos.cordasGraves({
        de: calcularNota(this.tema, acorde + passo, 0),
        quando: quando + metade * 0.5 * duracaoDaBatida,
        duracao: duracaoDaBatida * 0.45,
        volume: (metade === 0 ? 0.8 : 0.55) * (0.85 + Math.random() * 0.3),
      });
    }
  }
}
