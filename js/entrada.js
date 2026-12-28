/**
 * ENTRADA (teclado e mouse)
 *
 * Traduz teclas e mouse em intenções: "andar para lá", "mirar para lá".
 * O resto do jogo não sabe quais teclas existem. Quando fizermos a versão
 * mobile, basta produzir essas mesmas intenções a partir do toque.
 */

import { MIRA } from './configuracao.js';

export const MODO_DE_MIRA = {
  AUTOMATICA: 'automática',
  MOUSE: 'mouse',
  TECLADO: 'teclado',
};

const TECLAS_DE_MOVIMENTO = {
  cima: 'KeyW',
  baixo: 'KeyS',
  esquerda: 'KeyA',
  direita: 'KeyD',
};

const TECLAS_DE_MIRA = {
  cima: 'ArrowUp',
  baixo: 'ArrowDown',
  esquerda: 'ArrowLeft',
  direita: 'ArrowRight',
};

export class Entrada {
  constructor(canvas) {
    this.canvas = canvas;
    this.teclasPressionadas = new Set();
    this.teclaDoPoder = null; // definida pelo Jogo, conforme as configurações
    this.camera = null; // definida pelo Jogo a cada partida
    this.mouseNaTela = null;
    this.mouse = { x: 0, y: 0, pressionado: false }; // em pontos da arena
    // Começa "parado há muito tempo", ou seja, com a mira automática.
    this.tempoSemMexerMouse = Infinity;

    this.registrarEventos();
  }

  registrarEventos() {
    window.addEventListener('keydown', (evento) => {
      this.teclasPressionadas.add(evento.code);
      // Impede que as setas rolem a página, mas deixa que movam os controles de volume.
      const estaEmControle = evento.target instanceof HTMLInputElement;
      if (Object.values(TECLAS_DE_MIRA).includes(evento.code) && !estaEmControle) {
        evento.preventDefault();
      }
      // Espaço, por exemplo, rola a página. Em um botão ele deve continuar clicando.
      const estaEmBotao = evento.target instanceof HTMLButtonElement;
      if (evento.code === this.teclaDoPoder && !estaEmBotao) evento.preventDefault();
    });
    window.addEventListener('keyup', (evento) => {
      this.teclasPressionadas.delete(evento.code);
    });

    // Ao trocar de janela, o "keyup" nunca chega e a tecla ficaria presa.
    window.addEventListener('blur', () => {
      this.teclasPressionadas.clear();
      this.mouse.pressionado = false;
    });

    this.canvas.addEventListener('mousemove', (evento) => this.guardarMouse(evento));
    this.canvas.addEventListener('mousedown', (evento) => {
      this.guardarMouse(evento);
      this.mouse.pressionado = true;
    });
    window.addEventListener('mouseup', () => {
      this.mouse.pressionado = false;
    });
  }

  /** Guarda onde o mouse está na tela, de 0 (começo) a 1 (fim). */
  guardarMouse(evento) {
    const area = this.canvas.getBoundingClientRect();
    this.mouseNaTela = {
      x: (evento.clientX - area.left) / area.width,
      y: (evento.clientY - area.top) / area.height,
    };
    this.tempoSemMexerMouse = 0;
    this.converterMouse();
  }

  /**
   * Refeito a cada passo: com o zoom, a arena se move sob um mouse parado, e o
   * ponto apontado muda mesmo sem o jogador mexer nele.
   */
  converterMouse() {
    if (this.mouseNaTela)
      Object.assign(this.mouse, this.camera.converterParaArena(this.mouseNaTela));
  }

  atualizar(dt) {
    this.tempoSemMexerMouse += dt;
    this.converterMouse();
  }

  obterMovimento() {
    return this.lerDirecao(TECLAS_DE_MOVIMENTO);
  }

  querUsarHabilidade() {
    return this.teclasPressionadas.has(this.teclaDoPoder);
  }

  obterDirecaoDoTeclado() {
    return this.lerDirecao(TECLAS_DE_MIRA);
  }

  /** Setas têm prioridade, depois o mouse; sem nenhum dos dois, automática. */
  obterModoDeMira() {
    const direcao = this.obterDirecaoDoTeclado();
    if (direcao.x !== 0 || direcao.y !== 0) return MODO_DE_MIRA.TECLADO;

    const mouseEmUso =
      this.mouse.pressionado || this.tempoSemMexerMouse < MIRA.tempoAteVoltarAoAutomatico;
    return mouseEmUso ? MODO_DE_MIRA.MOUSE : MODO_DE_MIRA.AUTOMATICA;
  }

  /** Devolve um vetor de tamanho 1 (ou zero, se nada estiver pressionado). */
  lerDirecao(teclas) {
    const valorDaTecla = (codigo) => (this.teclasPressionadas.has(codigo) ? 1 : 0);
    const x = valorDaTecla(teclas.direita) - valorDaTecla(teclas.esquerda);
    const y = valorDaTecla(teclas.baixo) - valorDaTecla(teclas.cima);

    // Sem dividir pelo tamanho, andar na diagonal seria 41% mais rápido,
    // porque a diagonal de um quadrado de lado 1 mede 1,41 (Pitágoras).
    const tamanho = Math.hypot(x, y) || 1;
    return { x: x / tamanho, y: y / tamanho };
  }
}
