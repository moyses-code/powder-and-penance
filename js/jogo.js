/**
 * JOGO
 *
 * Guarda o estado da partida e coordena as outras partes. As regras de cada
 * coisa ficam no arquivo dela; aqui decidimos só a ordem em que acontecem.
 */

import { JOGADOR } from './configuracao.js';
import { separarInimigos } from './entidades/inimigos.js';
import { Jogador } from './entidades/jogador.js';
import { criarParticulas } from './entidades/particulas.js';
import { carregarMapa } from './mapa.js';
import { CampoDeNavegacao } from './navegacao.js';
import { sortearMelhorias } from './sistemas/melhorias.js';
import { lerRecorde, salvarRecorde } from './sistemas/recorde.js';
import { Rodadas } from './sistemas/rodadas.js';

/** Situações possíveis do jogo. Só em JOGANDO o tempo da partida corre. */
export const ESTADO = {
  MENU: 'menu',
  MANUAL: 'manual',
  ENCERRADO: 'encerrado',
  JOGANDO: 'jogando',
  MELHORIA: 'melhoria',
  PAUSADO: 'pausado',
  FIM: 'fim',
};

export class Jogo {
  constructor(entrada) {
    this.entrada = entrada;
    this.recorde = lerRecorde();
    this.prepararPartida();
    this.estado = ESTADO.MENU;
  }

  /** Volta tudo ao início. O recorde é a única coisa que sobrevive. */
  prepararPartida() {
    this.jogador = new Jogador();
    this.inimigos = [];
    this.projeteis = [];
    this.essencias = [];
    this.particulas = [];
    this.opcoesDeMelhoria = [];
    this.tremorDeTela = 0;
    this.escurecimento = 0; // 1 = tela preta, 0 = normal
    this.bateuRecorde = false;

    this.mapa = null;
    this.rodadas = new Rodadas();
    this.rodadas.iniciarProxima(this);
  }

  /** Leva a luta para outro mapa. Não faz nada se já estivermos nele. */
  usarMapa(mapa) {
    if (this.mapa === mapa) return;

    this.mapa = mapa;
    carregarMapa(mapa);
    this.navegacao = new CampoDeNavegacao();
    this.jogador.irParaOCentro();
    this.projeteis = [];
    this.particulas = [];
    this.escurecimento = 1;
  }

  comecar() {
    this.prepararPartida();
    this.estado = ESTADO.JOGANDO;
  }

  voltarAoMenu() {
    this.prepararPartida();
    this.estado = ESTADO.MENU;
  }

  /**
   * Uma página não pode fechar a própria aba (o navegador proíbe), então
   * "sair do jogo" mostra uma tela de despedida.
   */
  encerrar() {
    this.estado = ESTADO.ENCERRADO;
  }

  /** O manual abre do menu ou da pausa e, ao fechar, volta para lá. */
  abrirManual() {
    this.estadoAntesDoManual = this.estado;
    this.estado = ESTADO.MANUAL;
  }

  fecharManual() {
    this.estado = this.estadoAntesDoManual;
  }

  alternarPausa() {
    if (this.estado === ESTADO.JOGANDO) {
      this.estado = ESTADO.PAUSADO;
    } else if (this.estado === ESTADO.PAUSADO) {
      this.estado = ESTADO.JOGANDO;
    }
  }

  /** Avança a partida em "dt" segundos (dt = delta time, o tempo do passo). */
  atualizar(dt) {
    if (this.estado !== ESTADO.JOGANDO) return;

    this.entrada.atualizar(dt);
    this.navegacao.atualizar(this.jogador);

    this.rodadas.atualizar(dt, this);
    this.jogador.atualizar(dt, this);
    this.inimigos.forEach((inimigo) => inimigo.atualizar(dt, this));
    separarInimigos(this.inimigos);
    this.projeteis.forEach((projetil) => projetil.atualizar(dt, this));
    this.essencias.forEach((essencia) => essencia.atualizar(dt, this));
    this.particulas.forEach((particula) => particula.atualizar(dt));
    this.tremorDeTela = Math.max(0, this.tremorDeTela - dt);
    this.escurecimento = Math.max(0, this.escurecimento - dt);

    this.removerInativos();
    this.verificarFimOuNovoNivel();
  }

  /**
   * As entidades só se marcam como inativas; a remoção acontece aqui, no fim.
   * Tirar um item da lista durante o percurso faria o laço pular o próximo.
   */
  removerInativos() {
    const estaAtivo = (entidade) => entidade.ativo;
    this.inimigos = this.inimigos.filter(estaAtivo);
    this.projeteis = this.projeteis.filter(estaAtivo);
    this.essencias = this.essencias.filter(estaAtivo);
    this.particulas = this.particulas.filter(estaAtivo);
  }

  verificarFimOuNovoNivel() {
    if (this.jogador.vida <= 0) {
      this.estado = ESTADO.FIM;
    } else if (this.jogador.podeSubirDeNivel()) {
      this.jogador.subirDeNivel();
      this.opcoesDeMelhoria = sortearMelhorias(this.jogador);
      this.estado = ESTADO.MELHORIA;
    }
  }

  escolherMelhoria(indice) {
    const melhoria = this.opcoesDeMelhoria[indice];
    if (this.estado !== ESTADO.MELHORIA || !melhoria) return;

    this.jogador.receberMelhoria(melhoria);
    // Um instante de proteção para o jogador se situar ao voltar.
    this.jogador.tempoInvulneravel = JOGADOR.tempoInvulneravel;
    this.estado = ESTADO.JOGANDO;
  }

  /** Chamado por Rodadas quando o último inimigo cai. */
  registrarRodadaVencida() {
    this.jogador.curar(JOGADOR.curaPorRodada);

    if (this.rodadas.vencidas > this.recorde) {
      this.recorde = this.rodadas.vencidas;
      this.bateuRecorde = true;
      salvarRecorde(this.recorde);
    }
  }

  soltarParticulas(x, y, cor, quantidade) {
    this.particulas.push(...criarParticulas(x, y, cor, quantidade));
  }
}
