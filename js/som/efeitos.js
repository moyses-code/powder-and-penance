/**
 * EFEITOS: a receita de cada som do jogo.
 *
 * Cada item tem:
 *   volume     de 0 a 1. Quanto mais frequente o som, mais baixo. Pode ser um
 *              valor por classe.
 *   intervalo  tempo mínimo, em segundos, entre dois iguais
 *   eco        quanto do salão de pedra se ouve (padrão: 0.15)
 *   importante a música se afasta para ele aparecer
 *   tocar      a receita. Recebe:
 *                voz    as peças do som (ver voz.js)
 *                versao número de 0 a 2, nunca igual ao da vez anterior
 *                nota   função que dá uma nota afinada com a música do momento
 *                dados  o que o jogo informou (classe, posição...)
 *
 * Para o jogo não enjoar, nenhuma receita usa valores fixos: variar() muda
 * altura, duração e timbre a cada vez, e "versao" troca parte da receita.
 */

import { PARCIAIS, variar } from './voz.js';

/* ==================== ARMAS ==================== */

/** Som do ataque básico, pelo "id" da classe. */
const ARMAS = {
  /** Revólver abafado: mais pancada do que estalo, porque se ouve o tempo todo. */
  classic(voz, versao) {
    const corpo = variar([150, 172, 134][versao], 0.06);
    voz.tom({ de: corpo, ate: 48, volume: 0.7, duracao: variar(0.13, 0.15) });
    voz.ruido({ de: variar(1500, 0.2), ate: 300, filtro: 'lowpass', volume: 0.55, duracao: 0.09 });
    voz.ruido({ de: variar(700, 0.2), ate: 180, volume: 0.25, duracao: variar(0.24, 0.2) });
    // O tambor da arma girando, só em parte dos tiros.
    if (versao === 1)
      voz.metal({ de: variar(1250, 0.1), volume: 0.05, duracao: 0.06, atraso: 0.1 });
  },

  /**
   * Lâmina grande e afiada: o corte abre depressa, o fio canta por um instante
   * e o peso do machado vem por baixo.
   */
  berserk(voz, versao) {
    const corte = variar([1500, 1750, 1300][versao], 0.08);
    // O fio cortando o ar. Foco alto = faixa estreita, que soa fina e afiada.
    voz.ruido({
      de: corte,
      ate: corte * 1.9,
      foco: 3.5,
      volume: 0.42,
      ataque: 0.035,
      duracao: 0.1,
    });
    voz.ruido({
      de: corte * 1.7,
      ate: corte * 0.45,
      foco: 2.5,
      volume: 0.36,
      ataque: 0.02,
      duracao: variar(0.2, 0.12),
      atraso: 0.05,
    });
    // O aço vibra pouco: mais longo, cansaria na repetição.
    voz.metal({
      de: variar([980, 1090, 880][versao], 0.04),
      volume: 0.09,
      duracao: variar(0.24, 0.15),
      atraso: 0.03,
    });
    // O peso: ar grave deslocado e o tranco do cabo.
    voz.ruido({ de: 420, ate: 170, foco: 1, volume: 0.4, ataque: 0.03, duracao: 0.2 });
    voz.tom({ de: variar(120, 0.08), ate: 50, volume: 0.6, ataque: 0.015, duracao: 0.2 });
  },

  /** Soco, soco e chute: sopros curtos de alturas diferentes. */
  martialArtist(voz, versao) {
    const altura = variar([620, 780, 400][versao], 0.12);
    const duracao = [0.09, 0.08, 0.15][versao];
    voz.ruido({ de: altura, ate: altura * 1.7, foco: 1.3, volume: 0.5, ataque: 0.03, duracao });
  },

  /** Magia: um sopro que sobe e uma nota da música, quase apagada. */
  mage(voz, versao, nota) {
    const altura = nota([0, 4, 2][versao], 2);
    voz.tom({
      de: altura * 0.5,
      ate: altura,
      volume: 0.28,
      ataque: 0.03,
      duracao: variar(0.3, 0.1),
    });
    voz.tom({ de: altura * 1.005, onda: 'triangle', volume: 0.12, ataque: 0.05, duracao: 0.36 });
    voz.ruido({
      de: 500,
      ate: variar(1900, 0.2),
      foco: 2,
      volume: 0.22,
      ataque: 0.06,
      duracao: 0.24,
    });
  },

  /**
   * Corda abafada e um sopro leve. É a arma que mais atira, então o som é curto,
   * baixo e sem agudo: nada nele fica vibrando.
   */
  archer(voz, versao) {
    const corda = variar([205, 228, 184][versao], 0.06);
    voz.tom({ de: corda, ate: corda * 0.6, volume: 0.5, ataque: 0.004, duracao: 0.085 });
    voz.ruido({
      de: variar(760, 0.15),
      ate: 380,
      foco: 0.8,
      volume: 0.13,
      ataque: 0.018,
      duracao: variar(0.1, 0.15),
    });
  },
};

/** O que se ouve quando cada arma acerta alguém. */
const ACERTOS = {
  classic(voz) {
    voz.ruido({ de: variar(620, 0.2), ate: 200, filtro: 'lowpass', volume: 0.6, duracao: 0.07 });
    voz.tom({ de: variar(170, 0.12), ate: 80, volume: 0.35, duracao: 0.07 });
  },
  berserk(voz) {
    voz.ruido({ de: variar(900, 0.2), ate: 160, filtro: 'lowpass', volume: 0.75, duracao: 0.13 });
    voz.tom({ de: variar(120, 0.1), ate: 50, volume: 0.6, duracao: 0.16 });
    voz.metal({ de: variar(640, 0.12), volume: 0.06, duracao: 0.14 });
  },
  martialArtist(voz, versao) {
    voz.ruido({ de: variar(480, 0.25), ate: 150, filtro: 'lowpass', volume: 0.6, duracao: 0.06 });
    voz.tom({ de: variar([190, 220, 140][versao], 0.1), ate: 72, volume: 0.5, duracao: 0.08 });
  },
  mage() {}, // a explosão da magia já é o som do acerto
  archer(voz) {
    voz.ruido({ de: variar(1100, 0.2), ate: 300, filtro: 'lowpass', volume: 0.45, duracao: 0.05 });
    voz.tom({ de: variar(240, 0.12), ate: 120, volume: 0.35, duracao: 0.06 });
  },
};

/* ==================== TODOS OS EFEITOS ==================== */

export const EFEITOS = {
  ataque: {
    volume: { classic: 0.45, berserk: 0.28, martialArtist: 0.39, mage: 0.22, archer: 0.18 },
    intervalo: 0.05,
    tocar: (voz, { versao, nota, dados }) => ARMAS[dados.classe](voz, versao, nota),
  },

  acerto: {
    volume: { classic: 0.45, berserk: 0.37, martialArtist: 0.27, mage: 0, archer: 0.34 },
    intervalo: 0.06,
    eco: 0.08,
    tocar: (voz, { versao, dados }) => ACERTOS[dados.classe](voz, versao),
  },

  tiroNaParede: {
    volume: 0.15,
    intervalo: 0.12,
    tocar(voz) {
      voz.ruido({ de: variar(1400, 0.3), ate: 500, volume: 0.6, duracao: 0.05 });
    },
  },

  explosaoDeMagia: {
    volume: 0.33,
    intervalo: 0.08,
    eco: 0.3,
    tocar(voz, { versao }) {
      voz.tom({ de: variar([130, 110, 150][versao], 0.08), ate: 42, volume: 0.7, duracao: 0.28 });
      voz.ruido({ de: variar(1100, 0.2), ate: 180, filtro: 'lowpass', volume: 0.55, duracao: 0.3 });
    },
  },

  /** Ossos e trapos caindo. Uma nota grave some com a alma. */
  morteDeInimigo: {
    volume: 0.35,
    intervalo: 0.07,
    eco: 0.3,
    tocar(voz, { versao }) {
      voz.ruido({ de: variar(420, 0.25), ate: 110, filtro: 'lowpass', volume: 0.8, duracao: 0.24 });
      const batidas = [2, 3, 1][versao];
      for (let i = 0; i < batidas; i++) {
        voz.ruido({
          de: variar(900, 0.4),
          foco: 5,
          volume: 0.55,
          duracao: 0.035,
          atraso: 0.05 + i * variar(0.07, 0.4),
        });
      }
      voz.tom({ de: variar(155, 0.15), ate: 62, volume: 0.35, ataque: 0.03, duracao: 0.34 });
    },
  },

  /** Uma nota da música, bem baixa. Várias seguidas viram um arpejo. */
  essencia: {
    volume: 0.06,
    intervalo: 0.09,
    eco: 0.5,
    tocar(voz, { nota, sequencia }) {
      const SUBIDA = [0, 2, 4, 7, 9, 7, 4, 2];
      const frequencia = nota(SUBIDA[sequencia % SUBIDA.length], 2);
      voz.corda({ de: frequencia, volume: 0.7, duracao: 0.9, brilho: 0.3 });
    },
  },

  jogadorFerido: {
    volume: 0.95,
    intervalo: 0.2,
    importante: true,
    tocar(voz) {
      voz.tom({ de: variar(125, 0.08), ate: 42, volume: 0.9, duracao: 0.3 });
      voz.ruido({ de: variar(800, 0.15), ate: 130, filtro: 'lowpass', volume: 0.7, duracao: 0.2 });
      voz.metal({ de: variar(290, 0.08), volume: 0.12, duracao: 0.35 });
    },
  },

  /* ---------- Poder ---------- */

  /** Precisa ser notado no meio da luta: um sino claro sobre um sopro que cresce. */
  poderPronto: {
    volume: 0.32,
    intervalo: 1,
    eco: 0.6,
    importante: true,
    tocar(voz, { nota }) {
      voz.ruido({ de: 300, ate: 1500, foco: 1.5, volume: 0.2, ataque: 0.35, duracao: 0.5 });
      [0, 4, 7].forEach((grau, i) => {
        voz.metal({
          de: nota(grau, 2),
          parciais: PARCIAIS.SINO,
          volume: 0.32,
          duracao: variar(1.8, 0.1),
          atraso: 0.22 + i * 0.09,
        });
      });
    },
  },

  /** Última vela: a chama reacende com um sopro e três sinos graves a sustentam. */
  ultimaVela: {
    volume: 0.45,
    intervalo: 1,
    eco: 0.7,
    importante: true,
    tocar(voz, { nota }) {
      voz.ruido({ de: 200, ate: 1800, foco: 1.2, volume: 0.45, ataque: 0.12, duracao: 0.6 });
      [0, 2, 4].forEach((grau, i) => {
        voz.metal({
          de: nota(grau, 1),
          parciais: PARCIAIS.SINO,
          volume: 0.4,
          duracao: variar(2.2, 0.1),
          atraso: 0.1 + i * 0.14,
        });
      });
    },
  },

  /** Classic: a corda gira no ar e sai. */
  laco: {
    volume: 0.44,
    intervalo: 0.1,
    importante: true,
    tocar(voz) {
      voz.ruido({ de: 500, ate: 1300, foco: 2, volume: 0.6, ataque: 0.06, duracao: 0.16 });
      voz.ruido({
        de: 1300,
        ate: 600,
        foco: 2,
        volume: 0.6,
        ataque: 0.04,
        duracao: 0.3,
        atraso: 0.1,
      });
      voz.corda({ de: variar(92, 0.05), volume: 0.4, duracao: 0.35, brilho: 0.3 });
    },
  },

  /** A ponta prende na pedra e a corda estica. */
  lacoPrendeu: {
    volume: 0.33,
    intervalo: 0.1,
    tocar(voz) {
      voz.metal({ de: variar(520, 0.06), volume: 0.35, duracao: 0.3 });
      voz.ruido({ de: 700, ate: 200, filtro: 'lowpass', volume: 0.6, duracao: 0.1 });
      voz.corda({ de: variar(70, 0.05), volume: 0.6, duracao: 0.5, brilho: 0.4 });
      voz.ruido({ de: 260, ate: 900, foco: 1.2, volume: 0.45, ataque: 0.15, duracao: 0.45 });
    },
  },

  /** Berserk: uma passagem da lâmina por volta do machado, cada vez mais fortes, e um rugido por baixo. */
  giro: {
    volume: 0.47,
    intervalo: 0.5,
    importante: true,
    tocar(voz) {
      const VOLTAS = 14;
      const TEMPO_DA_VOLTA = 0.1786; // igual a voltasPorSegundo, em classes.js
      for (let i = 0; i < VOLTAS; i++) {
        const altura = variar(260 + i * 11, 0.08);
        voz.ruido({
          de: altura,
          ate: altura * 2.1,
          foco: 1.6,
          volume: 0.4 + i * 0.02,
          ataque: 0.07,
          duracao: 0.17,
          atraso: i * TEMPO_DA_VOLTA,
        });
      }
      voz.tom({ de: 58, ate: 88, onda: 'triangle', volume: 0.35, ataque: 0.5, duracao: 2.6 });
    },
  },

  /** Martial Artist: o mundo desacelera. Um tom que despenca puxa tudo junto. */
  passoRelampago: {
    volume: 0.2,
    intervalo: 0.5,
    eco: 0.5,
    importante: true,
    tocar(voz) {
      voz.tom({ de: 340, ate: 44, volume: 0.55, ataque: 0.01, duracao: 0.7 });
      voz.ruido({ de: 2600, ate: 160, foco: 1.2, volume: 0.35, ataque: 0.02, duracao: 0.6 });
      voz.tom({ de: 49, volume: 0.35, ataque: 0.5, duracao: 2.1, atraso: 0.2 });
    },
  },

  /** Cada salto: estalo de raio e trovão curto. Sobe a cada alvo seguido. */
  raio: {
    volume: 0.71,
    intervalo: 0.08,
    eco: 0.45,
    tocar(voz, { sequencia }) {
      const subida = 1 + Math.min(sequencia, 8) * 0.07;
      voz.ruido({ de: 3400, ate: 700, filtro: 'lowpass', volume: 0.6, duracao: 0.07 });
      voz.ruido({
        de: variar(1700, 0.2) * subida,
        foco: 3,
        volume: 0.5,
        duracao: 0.05,
        atraso: 0.035,
      });
      voz.ruido({
        de: variar(1200, 0.2) * subida,
        foco: 3,
        volume: 0.35,
        duracao: 0.06,
        atraso: 0.08,
      });
      voz.tom({ de: 160 * subida, ate: 46, volume: 0.75, duracao: 0.24 });
      voz.ruido({ de: 240, ate: 80, filtro: 'lowpass', volume: 0.6, ataque: 0.03, duracao: 0.4 });
    },
  },

  /** Mage: abre com um sopro ao contrário e ronca enquanto dura (3 segundos). */
  buracoNegro: {
    volume: 0.73,
    intervalo: 0.5,
    eco: 0.45,
    importante: true,
    tocar(voz) {
      voz.ruido({ de: 1500, ate: 90, foco: 1.5, volume: 0.5, ataque: 0.3, duracao: 0.8 });
      voz.tom({ de: 74, ate: 38, volume: 0.7, ataque: 0.25, duracao: 3 });
      // Dois tons quase iguais "batem" um no outro e criam uma pulsação lenta.
      voz.tom({ de: 110, ate: 82, onda: 'triangle', volume: 0.22, ataque: 0.6, duracao: 2.9 });
      voz.tom({ de: 113, ate: 85, onda: 'triangle', volume: 0.22, ataque: 0.6, duracao: 2.9 });
      voz.ruido({ de: 170, ate: 420, foco: 3, volume: 0.4, ataque: 1, duracao: 2.8 });
    },
  },

  /** Archer: a corda range, depois solta para o alto. */
  chuvaDeFlechas: {
    volume: 0.28,
    intervalo: 0.5,
    importante: true,
    tocar(voz) {
      for (let i = 0; i < 4; i++) {
        voz.ruido({
          de: 380 + i * 90,
          foco: 9,
          volume: 0.5,
          ataque: 0.03,
          duracao: 0.09,
          atraso: i * 0.11,
        });
      }
      voz.corda({ de: 98, volume: 0.8, duracao: 0.6, brilho: 0.45, atraso: 0.5 });
      voz.ruido({
        de: 700,
        ate: 2300,
        foco: 2,
        volume: 0.45,
        ataque: 0.05,
        duracao: 0.45,
        atraso: 0.5,
      });
    },
  },

  /** Muitas flechas fincando no chão quase juntas. */
  rajadaDeFlechas: {
    volume: 0.95,
    intervalo: 0.2,
    eco: 0.3,
    tocar(voz) {
      const FLECHAS_OUVIDAS = 8;
      for (let i = 0; i < FLECHAS_OUVIDAS; i++) {
        const atraso = Math.random() * 0.13;
        voz.ruido({
          de: variar(800, 0.4),
          ate: 200,
          volume: 0.35,
          duracao: 0.06,
          atraso,
        });
        voz.tom({ de: variar(210, 0.3), ate: 90, volume: 0.14, duracao: 0.07, atraso });
      }
      voz.tom({ de: 88, ate: 44, volume: 0.6, duracao: 0.25 });
    },
  },

  /* ---------- Inimigos comuns ---------- */

  /** Um murmúrio por grupo, e não um por inimigo. */
  nascimento: {
    volume: 0.16,
    intervalo: 1.5,
    eco: 0.7,
    tocar(voz) {
      voz.ruido({
        de: variar(260, 0.2),
        ate: 480,
        foco: 5,
        volume: 0.6,
        ataque: 0.4,
        duracao: 0.9,
      });
      voz.tom({ de: variar(66, 0.1), ate: 88, volume: 0.4, ataque: 0.35, duracao: 0.9 });
    },
  },

  /** Lanceiro e Guardião Oco avisam com a armadura antes de correr. */
  avisoDeInvestida: {
    volume: 0.52,
    intervalo: 0.25,
    tocar(voz, { versao }) {
      const chacoalhos = [2, 3, 2][versao];
      for (let i = 0; i < chacoalhos; i++) {
        voz.metal({
          de: variar(430, 0.2),
          volume: 0.24,
          duracao: 0.12,
          atraso: i * variar(0.09, 0.2),
        });
      }
    },
  },

  investida: {
    volume: 0.33,
    intervalo: 0.2,
    tocar(voz) {
      voz.ruido({
        de: variar(300, 0.15),
        ate: 800,
        foco: 1.1,
        volume: 0.65,
        ataque: 0.05,
        duracao: 0.32,
      });
    },
  },

  /** O Lanceiro bateu na parede e ficou atordoado: hora de atacar. */
  batidaNaParede: {
    volume: 0.34,
    intervalo: 0.15,
    eco: 0.35,
    tocar(voz) {
      voz.metal({ de: variar(240, 0.1), volume: 0.4, duracao: 0.4 });
      voz.ruido({ de: 520, ate: 110, filtro: 'lowpass', volume: 0.8, duracao: 0.18 });
    },
  },

  armarBesta: {
    volume: 0.37,
    intervalo: 0.3,
    tocar(voz) {
      for (let i = 0; i < 3; i++) {
        voz.ruido({
          de: variar(1000 + i * 130, 0.08),
          foco: 7,
          volume: 0.6,
          duracao: 0.03,
          atraso: i * 0.08,
        });
      }
    },
  },

  tiroDeBesta: {
    volume: 0.15,
    intervalo: 0.12,
    tocar(voz) {
      voz.corda({ de: variar(84, 0.08), volume: 0.6, duracao: 0.16, brilho: 0.5 });
      voz.ruido({ de: variar(1000, 0.15), ate: 450, foco: 1.5, volume: 0.4, duracao: 0.14 });
    },
  },

  /* ---------- Inimigos avançados ---------- */

  /** O escudo do Guardião segurou o golpe: ataque por trás. */
  escudo: {
    volume: 0.24,
    intervalo: 0.1,
    eco: 0.3,
    tocar(voz, { versao }) {
      voz.metal({
        de: variar([350, 410, 310][versao], 0.06),
        volume: 0.45,
        duracao: variar(0.35, 0.2),
      });
      voz.ruido({ de: 1500, ate: 600, volume: 0.25, duracao: 0.04 });
    },
  },

  /** Badalada do Carneiro do Sino, grave e longa. */
  sino: {
    volume: 0.27,
    intervalo: 0.4,
    eco: 0.8,
    importante: true,
    tocar(voz) {
      voz.metal({ de: variar(196, 0.02), parciais: PARCIAIS.SINO, volume: 0.6, duracao: 3 });
    },
  },

  erguerPa: {
    volume: 0.32,
    intervalo: 0.3,
    eco: 0.4,
    tocar(voz) {
      voz.ruido({ de: 170, ate: 420, foco: 2, volume: 0.7, ataque: 0.35, duracao: 0.65 });
      voz.metal({ de: variar(330, 0.08), volume: 0.1, duracao: 0.4 });
    },
  },

  /** A pá do Coveiro entra na terra, e a terra se abre. */
  pazada: {
    volume: 0.68,
    intervalo: 0.2,
    eco: 0.45,
    importante: true,
    tocar(voz) {
      voz.tom({ de: 100, ate: 38, volume: 0.9, duracao: 0.32 });
      voz.metal({ de: variar(380, 0.06), volume: 0.2, duracao: 0.45 });
      voz.ruido({ de: 520, ate: 120, filtro: 'lowpass', volume: 0.7, duracao: 0.25 });
      voz.ruido({ de: 210, ate: 330, foco: 2, volume: 0.6, ataque: 0.3, duracao: 1, atraso: 0.15 });
    },
  },

  erguerMachado: {
    volume: 0.53,
    intervalo: 0.3,
    eco: 0.4,
    tocar(voz) {
      voz.tom({ de: 52, ate: 78, onda: 'triangle', volume: 0.6, ataque: 0.4, duracao: 0.7 });
      voz.ruido({ de: 260, ate: 460, foco: 2, volume: 0.35, ataque: 0.3, duracao: 0.65 });
      voz.metal({ de: variar(210, 0.06), volume: 0.16, duracao: 0.7 });
    },
  },

  /** O golpe do Carrasco racha o chão. */
  golpeNoChao: {
    volume: 1.0,
    intervalo: 0.2,
    eco: 0.6,
    importante: true,
    tocar(voz) {
      voz.tom({ de: 92, ate: 30, volume: 1, duracao: 0.55 });
      voz.ruido({ de: 900, ate: 90, filtro: 'lowpass', volume: 0.8, duracao: 0.5 });
      voz.ruido({ de: 620, ate: 240, foco: 0.8, volume: 0.45, duracao: 0.4 }); // pedra rachando
      voz.metal({ de: variar(170, 0.05), volume: 0.2, duracao: 0.8 });
    },
  },

  /** O Vulto fica sólido: um sussurro que se aproxima. É a hora de feri-lo. */
  vultoAparece: {
    volume: 0.18,
    intervalo: 0.25,
    eco: 0.8,
    tocar(voz) {
      voz.ruido({ de: 600, ate: 1500, foco: 6, volume: 0.6, ataque: 0.3, duracao: 0.5 });
      voz.ruido({ de: 900, ate: 2100, foco: 8, volume: 0.35, ataque: 0.35, duracao: 0.55 });
      voz.tom({ de: 233, ate: 220, volume: 0.15, ataque: 0.2, duracao: 0.6 });
    },
  },

  /** Correntes do incensário. O intervalo grande evita um barulho sem fim. */
  incensario: {
    volume: 0.11,
    intervalo: 1.6,
    eco: 0.4,
    tocar(voz) {
      voz.metal({ de: variar(760, 0.15), volume: 0.18, duracao: 0.2 });
      voz.metal({ de: variar(910, 0.15), volume: 0.12, duracao: 0.2, atraso: 0.12 });
      voz.ruido({ de: 700, ate: 300, foco: 1, volume: 0.5, ataque: 0.1, duracao: 0.5 });
    },
  },

  /* ---------- Partida ---------- */

  rodadaComeca: {
    volume: 0.75,
    intervalo: 1,
    eco: 0.7,
    tocar(voz) {
      [0, 0.32].forEach((atraso, i) => {
        voz.tom({ de: 98, ate: 46, volume: 0.6 + i * 0.3, duracao: 0.5, atraso });
        voz.ruido({ de: 420, ate: 200, volume: 0.3, duracao: 0.14, atraso });
      });
    },
  },

  /**
   * Cena do despertar, 1: uma batida para cada um dos primeiros olhos, uma corrida
   * de batidas quando eles tomam a tela, e um grave enquanto a câmera se aproxima.
   * Os tempos acompanham sistemas/despertar.js.
   */
  olhosSeAcendem: {
    volume: 0.8,
    intervalo: 1,
    eco: 0.6,
    importante: true,
    tocar(voz) {
      const BATIDAS = [0, 0.5, 0.9, 1.15, 1.36, 1.53, 1.67, 1.78, 1.87, 1.94]; // em segundos
      BATIDAS.forEach((atraso, i) => {
        const volume = 0.45 + i * 0.05;
        voz.tom({ de: 74, ate: 36, volume, duracao: 0.24, atraso });
        voz.ruido({ de: 260, ate: 90, filtro: 'lowpass', volume: 0.2, duracao: 0.1, atraso });
      });
      // Um sopro que cresce com a multidão e corta de repente.
      const MULTIDAO = { ataque: 1.05, duracao: 1.12, atraso: 0.9 };
      voz.ruido({ de: 90, ate: 1100, foco: 0.8, volume: 0.45, ...MULTIDAO });
      voz.tom({ de: 58, ate: 41, volume: 0.45, ataque: 0.5, duracao: 0.85, atraso: 2.1 });
    },
  },

  /** Cena do despertar, 2: o sino grande e a pancada, quando a frase cai. */
  condenadosDespertam: {
    volume: 1,
    intervalo: 1,
    eco: 1,
    importante: true,
    tocar(voz, { nota }) {
      voz.metal({ de: nota(0, 0), parciais: PARCIAIS.SINO, volume: 0.85, duracao: 4 });
      voz.tom({ de: 96, ate: 28, volume: 1, duracao: 1.3 });
      voz.ruido({ de: 900, ate: 70, filtro: 'lowpass', volume: 0.6, duracao: 0.7 });
    },
  },

  /** Alaúde em arpejo. A ordem das notas muda a cada vitória. */
  rodadaVencida: {
    volume: 0.18,
    intervalo: 1,
    eco: 0.6,
    tocar(voz, { versao, nota }) {
      const FRASES = [
        [0, 2, 4, 7],
        [4, 2, 4, 7],
        [0, 4, 6, 7],
      ];
      FRASES[versao].forEach((grau, i) => {
        voz.corda({ de: nota(grau, 1), volume: 0.6, duracao: 2, atraso: i * 0.13 });
      });
      voz.corda({ de: nota(0, 0), volume: 0.5, duracao: 2.4 });
    },
  },

  /** Pedra arrastando devagar. */
  portaAbre: {
    volume: 0.78,
    intervalo: 1,
    eco: 0.6,
    importante: true,
    tocar(voz) {
      voz.ruido({ de: 210, ate: 300, foco: 0.7, volume: 0.6, ataque: 0.3, duracao: 2 });
      for (let i = 0; i < 9; i++) {
        voz.ruido({
          de: variar(330, 0.3),
          foco: 4,
          volume: 0.3,
          ataque: 0.03,
          duracao: 0.16,
          atraso: 0.1 + i * variar(0.17, 0.2),
        });
      }
      voz.tom({ de: 78, ate: 36, volume: 0.8, duracao: 0.5, atraso: 1.7 });
    },
  },

  /** Passos que se afastam no corredor de pedra. */
  atravessaPorta: {
    volume: 0.45,
    intervalo: 1,
    eco: 0.9,
    tocar(voz) {
      for (let i = 0; i < 4; i++) {
        const volume = 0.6 - i * 0.12;
        voz.ruido({
          de: variar(420, 0.15),
          ate: 160,
          filtro: 'lowpass',
          volume,
          duracao: 0.07,
          atraso: i * 0.25,
        });
      }
      voz.ruido({ de: 220, ate: 620, foco: 1, volume: 0.35, ataque: 0.6, duracao: 1.2 });
    },
  },

  subiuDeNivel: {
    volume: 0.28,
    intervalo: 0.5,
    eco: 0.7,
    tocar(voz, { versao, nota }) {
      const NOTAS = [
        [0, 4, 7, 9],
        [2, 4, 7, 11],
        [0, 2, 7, 9],
      ][versao];
      NOTAS.forEach((grau, i) => {
        voz.corda({ de: nota(grau, 2), volume: 0.5, duracao: 1.8, atraso: i * 0.08 });
      });
      voz.tom({ de: nota(0, 1), volume: 0.15, ataque: 0.3, duracao: 1.4 });
    },
  },

  melhoriaEscolhida: {
    volume: 0.25,
    intervalo: 0.1,
    eco: 0.5,
    tocar(voz, { nota }) {
      voz.corda({ de: nota(0, 1), volume: 0.6, duracao: 1.4 });
      voz.corda({ de: nota(4, 1), volume: 0.5, duracao: 1.4, atraso: 0.03 });
      voz.tom({ de: 90, ate: 55, volume: 0.4, duracao: 0.2 });
    },
  },

  /** Fim da partida: sino grave e um acorde que afunda. */
  derrota: {
    volume: 0.47,
    intervalo: 1,
    eco: 0.9,
    tocar(voz, { nota }) {
      voz.metal({ de: nota(0, 1), parciais: PARCIAIS.SINO, volume: 0.6, duracao: 4.5 });
      voz.tom({
        de: nota(0, 0),
        ate: nota(0, 0) * 0.94,
        onda: 'triangle',
        volume: 0.3,
        ataque: 0.4,
        duracao: 3.5,
      });
      voz.tom({
        de: nota(2, 0),
        ate: nota(2, 0) * 0.94,
        onda: 'triangle',
        volume: 0.2,
        ataque: 0.6,
        duracao: 3.5,
      });
    },
  },

  /* ---------- Menus ---------- */

  /** Toque de madeira com uma corda discreta. */
  botao: {
    volume: 0.21,
    intervalo: 0.04,
    eco: 0.3,
    tocar(voz, { versao, nota }) {
      voz.ruido({ de: variar(850, 0.15), foco: 3, volume: 0.6, duracao: 0.035 });
      voz.corda({ de: nota([0, 4, 2][versao], 1), volume: 0.35, duracao: 0.5, brilho: 0.3 });
    },
  },

  virarCarta: {
    volume: 0.2,
    intervalo: 0.05,
    eco: 0.2,
    tocar(voz) {
      voz.ruido({
        de: variar(1500, 0.2),
        ate: variar(800, 0.2),
        foco: 1,
        volume: 0.6,
        ataque: 0.03,
        duracao: 0.12,
      });
    },
  },
};
