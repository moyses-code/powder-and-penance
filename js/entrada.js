/**
 * ENTRADA (teclado e mouse)
 *
 * Traduz teclas e mouse em intenções: "andar para lá", "mirar para lá".
 * O resto do jogo não sabe quais teclas existem. Quando fizermos a versão
 * mobile, basta produzir essas mesmas intenções a partir do toque.
 */

import { ALTURA_DA_FACHADA, ALTURA_VISIVEL, LARGURA_ARENA, MIRA } from './configuracao.js';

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
    this.mouse = { x: 0, y: 0, pressionado: false };
    // Começa "parado há muito tempo", ou seja, com a mira automática.
    this.tempoSemMexerMouse = Infinity;

    this.registrarEventos();
  }

  registrarEventos() {
    window.addEventListener('keydown', (evento) => {
      this.teclasPressionadas.add(evento.code);
      // Impede que as setas rolem a página.
      if (Object.values(TECLAS_DE_MIRA).includes(evento.code)) {
        evento.preventDefault();
      }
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

  /** Converte a posição na tela para a posição dentro da arena. */
  guardarMouse(evento) {
    const area = this.canvas.getBoundingClientRect();
    this.mouse.x = ((evento.clientX - area.left) / area.width) * LARGURA_ARENA;
    // O canvas começa na fachada, que fica acima do ponto (0, 0) da arena.
    this.mouse.y = ((evento.clientY - area.top) / area.height) * ALTURA_VISIVEL - ALTURA_DA_FACHADA;
    this.tempoSemMexerMouse = 0;
  }

  atualizar(dt) {
    this.tempoSemMexerMouse += dt;
  }

  obterMovimento() {
    return this.lerDirecao(TECLAS_DE_MOVIMENTO);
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
