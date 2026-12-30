/**
 * JOGO
 *
 * Guarda o estado da partida e coordena as outras partes. As regras de cada
 * coisa ficam no arquivo dela; aqui decidimos só a ordem em que acontecem.
 */

import { Camera } from './camera.js';
import { CLASSES } from './classes.js';
import { JOGADOR } from './configuracao.js';
import { separarInimigos } from './entidades/inimigos.js';
import { Jogador } from './entidades/jogador.js';
import { criarParticulas, criarPoeira } from './entidades/particulas.js';
import { carregarMapa } from './mapa.js';
import { CampoDeNavegacao } from './navegacao.js';
import { sortearMelhorias } from './sistemas/melhorias.js';
import { lerPreferencias, salvarPreferencias } from './sistemas/preferencias.js';
import { lerRecorde, salvarRecorde } from './sistemas/recorde.js';
import { Despertar } from './sistemas/despertar.js';
import { Rodadas } from './sistemas/rodadas.js';

/** Situações possíveis do jogo. Só em JOGANDO o tempo da partida corre. */
export const ESTADO = {
  MENU: 'menu',
  CLASSES: 'classes',
  MANUAL: 'manual',
  CONFIGURACOES: 'configuracoes',
  ENCERRADO: 'encerrado',
  JOGANDO: 'jogando',
  DESPERTAR: 'despertar', // cena que para o jogo; ver sistemas/despertar.js
  MELHORIA: 'melhoria',
  PAUSADO: 'pausado',
  FIM: 'fim',
};

/** Tempo, em segundos, que o clarão da explosão fica na tela. */
export const DURACAO_DA_EXPLOSAO = 0.28;

/** O mesmo para o rastro de cada salto do Passo Relâmpago. */
export const DURACAO_DO_RAIO = 0.3;

export class Jogo {
  constructor(entrada) {
    this.entrada = entrada;
    this.aoSoar = () => {}; // trocada em principal.js; sem ela, o jogo roda mudo
    this.recorde = lerRecorde();
    this.preferencias = lerPreferencias();
    this.entrada.teclaDoPoder = this.preferencias.teclaDoPoder.codigo;
    this.classe = CLASSES[0]; // trocada na tela de escolha
    this.prepararPartida();
    this.estado = ESTADO.MENU;
  }

  /** Avisa que algo com som aconteceu. Os nomes estão em som/efeitos.js. */
  tocarSom(nome, dados) {
    this.aoSoar(nome, dados);
  }

  /** Volta tudo ao início. Só o recorde e as preferências sobrevivem. */
  prepararPartida() {
    this.jogador = new Jogador(this.classe);
    this.camera = new Camera();
    this.entrada.camera = this.camera; // para converter a posição do mouse
    this.inimigos = [];
    this.projeteis = [];
    this.zonas = []; // áreas no chão: brasas, ondas, buraco negro e chuva
    this.essencias = [];
    this.particulas = [];
    this.quedas = []; // só o efeito visual das mortes
    this.explosoes = []; // só o efeito visual; o dano está em projeteis.js
    this.raios = []; // só o efeito visual do Passo Relâmpago
    this.danoVemDaHabilidade = false; // ver registrarMorte()
    this.opcoesDeMelhoria = [];
    this.tremorDeTela = 0;
    this.escurecimento = 0; // 1 = tela preta, 0 = normal
    this.despertar = null; // a cena, enquanto ela acontece
    this.bateuRecorde = false;

    this.mapa = null;
    this.rodadas = new Rodadas();
    this.rodadas.iniciarProxima(this);
  }

  /**
   * Leva a luta para outro mapa. Não faz nada se já estivermos nele.
   * Quem posiciona o jogador é Rodadas, quando ele atravessa a porta.
   */
  usarMapa(mapa) {
    if (this.mapa === mapa) return;

    this.mapa = mapa;
    carregarMapa(mapa);
    this.navegacao = new CampoDeNavegacao();
    this.absorverEssencias();
    this.projeteis = [];
    this.zonas = [];
    this.particulas = [];
    this.quedas = [];
    this.escurecimento = 1;
  }

  /** Entrega a experiência que ainda estava voando até o jogador. */
  absorverEssencias() {
    this.essencias.forEach((essencia) => {
      this.jogador.experiencia += essencia.valor;
    });
    this.essencias = [];
  }

  abrirEscolhaDeClasse() {
    this.estado = ESTADO.CLASSES;
  }

  escolherClasse(classe) {
    this.classe = classe;
    this.comecar();
  }

  /** Começa do zero com a classe atual. */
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

  /** Manual e configurações abrem do menu ou da pausa e, ao fechar, voltam para lá. */
  abrirManual() {
    this.estadoAnterior = this.estado;
    this.estado = ESTADO.MANUAL;
  }

  abrirConfiguracoes() {
    this.estadoAnterior = this.estado;
    this.estado = ESTADO.CONFIGURACOES;
  }

  voltarAoEstadoAnterior() {
    this.estado = this.estadoAnterior;
  }

  mudarPreferencia(nome, valor) {
    this.preferencias[nome] = valor;
    this.entrada.teclaDoPoder = this.preferencias.teclaDoPoder.codigo;
    salvarPreferencias(this.preferencias);
  }

  alternarPausa() {
    if (this.estado === ESTADO.JOGANDO) {
      this.estado = ESTADO.PAUSADO;
    } else if (this.estado === ESTADO.PAUSADO) {
      this.estado = ESTADO.JOGANDO;
    }
  }

  /** Chamado por Rodadas, uma vez por partida. */
  comecarDespertar() {
    this.despertar = new Despertar();
    this.estado = ESTADO.DESPERTAR;
    this.tocarSom('despertar');
  }

  /** Durante a cena, só ela avança: jogador e inimigos ficam parados. */
  atualizarDespertar(dt) {
    this.despertar.atualizar(dt, this);
    if (!this.despertar.terminou()) return;
    this.despertar = null;
    this.estado = ESTADO.JOGANDO;
  }

  /** Avança a partida em "dt" segundos (dt = delta time, o tempo do passo). */
  atualizar(dt) {
    if (this.estado === ESTADO.DESPERTAR) this.atualizarDespertar(dt);
    if (this.estado !== ESTADO.JOGANDO) return;

    this.entrada.atualizar(dt);
    this.navegacao.atualizar(this.jogador);

    // Ao entrar na porta, quem move o jogador é Rodadas.
    if (!this.rodadas.estaAtravessando()) this.jogador.atualizar(dt, this);
    this.camera.atualizar(dt, this);

    // Câmera lenta: o jogador usa o tempo normal e todo o resto usa este.
    const dtDoMundo = dt * (this.jogador.habilidadeEmUso?.ritmoDoMundo ?? 1);
    this.inimigos.forEach((inimigo) => inimigo.atualizar(dtDoMundo, this));
    separarInimigos(this.inimigos);
    this.projeteis.forEach((projetil) => projetil.atualizar(dtDoMundo, this));
    this.zonas.forEach((zona) => zona.atualizar(dtDoMundo, this));
    this.essencias.forEach((essencia) => essencia.atualizar(dtDoMundo, this));
    this.particulas.forEach((particula) => particula.atualizar(dtDoMundo));
    this.quedas.forEach((queda) => queda.atualizar(dtDoMundo, this.inimigos.length));
    this.tremorDeTela = Math.max(0, this.tremorDeTela - dt);
    this.escurecimento = Math.max(0, this.escurecimento - dt);
    // Depois da linha acima, porque a travessia da porta escurece a tela.
    this.rodadas.atualizar(dtDoMundo, this);

    this.explosoes.forEach((explosao) => {
      explosao.tempoRestante -= dt;
    });
    this.raios.forEach((raio) => {
      raio.tempoRestante -= dt;
    });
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
    this.zonas = this.zonas.filter(estaAtivo);
    this.essencias = this.essencias.filter(estaAtivo);
    this.particulas = this.particulas.filter(estaAtivo);
    this.quedas = this.quedas.filter(estaAtivo);
    this.explosoes = this.explosoes.filter(({ tempoRestante }) => tempoRestante > 0);
    this.raios = this.raios.filter(({ tempoRestante }) => tempoRestante > 0);
  }

  verificarFimOuNovoNivel() {
    if (this.estado === ESTADO.DESPERTAR) return; // um nível novo espera a cena acabar

    if (this.jogador.vida <= 0) {
      this.estado = ESTADO.FIM;
      this.tocarSom('derrota');
    } else if (this.jogador.podeSubirDeNivel()) {
      this.jogador.subirDeNivel();
      this.opcoesDeMelhoria = sortearMelhorias(this.jogador);
      this.estado = ESTADO.MELHORIA;
      this.tocarSom('subiuDeNivel');
    }
  }

  escolherMelhoria(indice) {
    const melhoria = this.opcoesDeMelhoria[indice];
    if (this.estado !== ESTADO.MELHORIA || !melhoria) return;

    this.jogador.receberMelhoria(melhoria);
    this.tocarSom('melhoriaEscolhida');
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

  /** Chamado por todo inimigo que morre. Enche a barra da habilidade. */
  registrarMorte(inimigo) {
    const { carga } = this.jogador;
    const estavaCheia = carga.estaCheia();
    carga.contarMorte(inimigo, this.rodadas.numero, this.danoVemDaHabilidade);
    if (!estavaCheia && carga.estaCheia()) this.tocarSom('poderPronto');
  }

  soltarRaio(origem, destino) {
    this.raios.push({
      origem: { x: origem.x, y: origem.y },
      destino: { x: destino.x, y: destino.y },
      tempoRestante: DURACAO_DO_RAIO,
    });
  }

  soltarExplosao(x, y, raio) {
    this.explosoes.push({ x, y, raio, tempoRestante: DURACAO_DA_EXPLOSAO });
  }

  soltarParticulas(x, y, cor, quantidade) {
    this.particulas.push(...criarParticulas(x, y, cor, quantidade));
  }

  soltarPoeira(x, y) {
    this.particulas.push(criarPoeira(x, y));
  }
}
