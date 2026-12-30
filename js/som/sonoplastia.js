/**
 * SONOPLASTIA: decide o que soa, quando e com que força.
 *
 * O jogo só avisa o que aconteceu ("ataque", "morteDeInimigo"...), sem saber
 * nada de áudio. Aqui ficam as regras que evitam barulho e cansaço:
 *
 *  - INTERVALO: dois sons iguais quase juntos viram um só.
 *  - CANSAÇO: um som que se repete sem parar vai ficando mais baixo e volta ao
 *    normal depois de um tempo quieto. É o que o ouvido já faz sozinho.
 *  - VERSÕES: a mesma versão de um som nunca toca duas vezes seguidas.
 *  - LIMITE: com sons demais ao mesmo tempo, só entram os importantes.
 */

import { ESTADO } from '../jogo.js';
import { LARGURA_ARENA } from '../configuracao.js';
import { EFEITOS } from './efeitos.js';
import { MotorDeAudio } from './motorDeAudio.js';
import { Musica } from './musica.js';
import { variar, Voz } from './voz.js';

const MAXIMO_DE_VOZES = 22;
const QUANTIDADE_DE_VERSOES = 3;

/** Cansaço: quanto cada repetição pesa e em quantos segundos ela é esquecida. */
const PESO_DA_REPETICAO = 0.09;
const TEMPO_PARA_ESQUECER = 2.5;

/** Notas em sequência (essências, raios) recomeçam depois deste silêncio. */
const PAUSA_QUE_ENCERRA_SEQUENCIA = 0.7;

/** Sons muito à esquerda ou à direita incomodam no fone, então só um pouco. */
const ABERTURA_LATERAL = 0.45;

/** Volume e brilho (Hz) da música em cada situação. */
const MUSICA_POR_ESTADO = {
  [ESTADO.JOGANDO]: { volume: 1, brilho: 9000 },
  [ESTADO.DESPERTAR]: { volume: 0.1, brilho: 500, rapidez: 0.3 },
  [ESTADO.MELHORIA]: { volume: 0.7, brilho: 1400 },
  [ESTADO.PAUSADO]: { volume: 0.45, brilho: 700 },
  [ESTADO.FIM]: { volume: 0.35, brilho: 900 },
  [ESTADO.ENCERRADO]: { volume: 0, brilho: 700 },
};
const MUSICA_NOS_MENUS = { volume: 0.85, brilho: 6000 };
/** O mundo desacelera e a música parece vir de longe. */
const MUSICA_NA_CAMERA_LENTA = { volume: 0.6, brilho: 380, rapidez: 0.15 };
const MUSICA_NA_TRAVESSIA = { volume: 0, brilho: 900, rapidez: 0.3 };

export class Sonoplastia {
  constructor(motor = new MotorDeAudio()) {
    this.motor = motor;
    this.vozes = new Set();
    this.memoria = {}; // o que se sabe de cada efeito: última vez, cansaço...
  }

  /**
   * O navegador só libera o áudio depois de um clique ou tecla. Os ouvintes
   * continuam ativos porque nem toda tecla vale: Esc, por exemplo, não libera.
   */
  esperarPrimeiroToque() {
    const liberar = () => {
      if (!this.motor.estaLigado()) this.ligar();
      this.motor.retomar();
    };
    // "capture" faz o áudio ligar antes de o botão clicado pedir o som dele.
    for (const evento of ['pointerdown', 'click', 'keydown']) {
      window.addEventListener(evento, liberar, { capture: true });
    }

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) this.motor.suspender();
      else this.motor.retomar();
    });
  }

  ligar(contexto) {
    this.motor.ligar(contexto);
    this.musica = new Musica(this.motor);
  }

  /* ==================== EFEITOS ==================== */

  /**
   * "dados" é o que o jogo souber do acontecimento. "x" posiciona o som entre
   * a esquerda e a direita; cada receita diz se usa mais alguma coisa.
   */
  tocar(nome, dados = {}) {
    if (!this.motor.estaLigado()) return;

    const efeito = EFEITOS[nome];
    const agora = this.motor.agora();
    const memoria = (this.memoria[nome] ??= {
      ultimaVez: -Infinity,
      cansaco: 0,
      versao: 0,
      sequencia: 0,
    });
    const silencio = agora - memoria.ultimaVez;
    if (silencio < efeito.intervalo) return;
    if (this.vozes.size >= MAXIMO_DE_VOZES && !efeito.importante) return;

    memoria.cansaco = memoria.cansaco * Math.exp(-silencio / TEMPO_PARA_ESQUECER) + 1;
    memoria.sequencia = silencio > PAUSA_QUE_ENCERRA_SEQUENCIA ? 0 : memoria.sequencia + 1;
    memoria.versao = sortearOutraVersao(memoria.versao);
    memoria.ultimaVez = agora;

    // O primeiro som sai inteiro; só as repetições pesam.
    const reducao = 1 / (1 + PESO_DA_REPETICAO * (memoria.cansaco - 1));
    const volume = efeito.volume[dados.classe] ?? efeito.volume; // pode variar por classe
    const x = dados.x ?? LARGURA_ARENA / 2;
    const voz = new Voz(this.motor, {
      volume: variar(volume * reducao, 0.1),
      lado: (x / LARGURA_ARENA - 0.5) * 2 * ABERTURA_LATERAL,
      eco: efeito.eco,
    });
    efeito.tocar(voz, {
      versao: memoria.versao,
      sequencia: memoria.sequencia,
      nota: (grau, oitava) => this.musica.obterNota(grau, oitava),
      dados,
    });
    this.vozes.add(voz);
    if (efeito.importante) this.motor.recuarMusica(0.5);
  }

  /* ==================== A CADA QUADRO ==================== */

  atualizar(dt, jogo) {
    this.motor.definirVolumes(lerVolumesEscolhidos(jogo.preferencias));
    if (!this.motor.estaLigado()) return;

    for (const voz of this.vozes) {
      if (!voz.terminou()) continue;
      voz.desligar();
      this.vozes.delete(voz);
    }
    this.motor.ajustarMusica(escolherSomDaMusica(jogo));
    this.musica.trocarTema(escolherTema(jogo));
    this.musica.atualizar(dt, calcularTensao(jogo));
  }
}

function lerVolumesEscolhidos(preferencias) {
  const { volumeDaMusica, musicaMuda, volumeDosEfeitos, efeitosMudos } = preferencias;
  return {
    musica: musicaMuda ? 0 : converterPorcentagem(volumeDaMusica),
    efeitos: efeitosMudos ? 0 : converterPorcentagem(volumeDosEfeitos),
  };
}

/** Ao quadrado, porque o ouvido quase não nota a diferença entre 100% e 50% de força. */
function converterPorcentagem(porcentagem) {
  return (porcentagem / 100) ** 2;
}

function sortearOutraVersao(anterior) {
  const avanco = 1 + Math.floor(Math.random() * (QUANTIDADE_DE_VERSOES - 1));
  return (anterior + avanco) % QUANTIDADE_DE_VERSOES;
}

function estaEmPartida({ estado, estadoAnterior }) {
  const ESTADOS_DA_PARTIDA = [
    ESTADO.JOGANDO,
    ESTADO.DESPERTAR,
    ESTADO.MELHORIA,
    ESTADO.PAUSADO,
    ESTADO.FIM,
  ];
  // Manual e configurações podem ter sido abertos do menu ou da pausa.
  const estaEmTelaDeApoio = [ESTADO.MANUAL, ESTADO.CONFIGURACOES].includes(estado);
  return ESTADOS_DA_PARTIDA.includes(estaEmTelaDeApoio ? estadoAnterior : estado);
}

function escolherTema(jogo) {
  return estaEmPartida(jogo) ? jogo.mapa.tema : 'menu';
}

function escolherSomDaMusica(jogo) {
  const { estado, jogador, rodadas } = jogo;
  if (estado === ESTADO.JOGANDO) {
    if (rodadas.estaAtravessando()) return MUSICA_NA_TRAVESSIA;
    if (jogador.habilidadeEmUso?.ritmoDoMundo < 1) return MUSICA_NA_CAMERA_LENTA;
  }
  if (MUSICA_POR_ESTADO[estado]) return MUSICA_POR_ESTADO[estado];
  return estaEmPartida(jogo) ? MUSICA_POR_ESTADO[ESTADO.PAUSADO] : MUSICA_NOS_MENUS;
}

/**
 * De 0 (calma) a 1 (perigo). Conta quantos inimigos há, se algum é avançado,
 * se a vida está baixa e, um pouco, o quanto a partida já avançou.
 */
function calcularTensao(jogo) {
  if (jogo.estado === ESTADO.FIM || !estaEmPartida(jogo)) return 0;

  const { inimigos, jogador, rodadas } = jogo;
  if (inimigos.length === 0) return 0.1;
  const INIMIGOS_PARA_O_MAXIMO = 18;
  const cerco = Math.min(1, inimigos.length / INIMIGOS_PARA_O_MAXIMO) * 0.55;
  const temAvancado = inimigos.some(({ ehAvancado }) => ehAvancado) ? 0.15 : 0;
  const perigo = jogador.vida / jogador.vidaMaxima < 0.35 ? 0.2 : 0;
  const avancoDaPartida = Math.min(0.15, rodadas.numero * 0.01);
  return Math.min(1, 0.12 + cerco + temAvancado + perigo + avancoDaPartida);
}
