/**
 * TECLAS: quais já têm uma função e quais podem ser escolhidas para o poder.
 *
 * O navegador informa duas coisas sobre cada tecla:
 *  - code: a posição no teclado ("KeyE"). É o que o jogo usa para comparar.
 *  - key: o que está escrito nela ("e"). É o que mostramos ao jogador.
 */

const USOS = {
  'usada para andar': ['KeyW', 'KeyA', 'KeyS', 'KeyD'],
  'usada para mirar': ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'],
  'usada para pausar': ['KeyP', 'Escape'],
  'usada para escolher classe e melhoria': [
    ...['Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5'],
    ...['Numpad1', 'Numpad2', 'Numpad3', 'Numpad4', 'Numpad5'],
  ],
  'usada para confirmar': ['Enter', 'NumpadEnter'],
};

/**
 * Teclas que o navegador ou o sistema usam. Ctrl é a mais perigosa: junto com
 * o W de andar, fecharia a aba do jogo.
 */
const RESERVADA =
  /^(Control|Alt|Meta|Tab|CapsLock|NumLock|ScrollLock|ContextMenu|PrintScreen|F\d+)/;

/** Devolve por que a tecla não pode ser escolhida, ou null se ela pode. */
export function explicarTeclaOcupada(codigo) {
  if (codigo === '' || RESERVADA.test(codigo)) return 'reservada pelo navegador ou pelo sistema';
  const uso = Object.entries(USOS).find(([, codigos]) => codigos.includes(codigo));
  return uso ? uso[0] : null;
}

/** Nome para mostrar na tela, a partir do evento do teclado. */
export function nomearTecla({ code, key }) {
  const NOMES = {
    Space: 'Espaço',
    ShiftLeft: 'Shift esquerdo',
    ShiftRight: 'Shift direito',
    ArrowUp: 'Seta para cima',
    ArrowDown: 'Seta para baixo',
    ArrowLeft: 'Seta para a esquerda',
    ArrowRight: 'Seta para a direita',
    ControlLeft: 'Ctrl',
    ControlRight: 'Ctrl',
  };
  if (NOMES[code]) return NOMES[code];
  if (key === 'Dead') return code; // acentos, como ´ e ~, não informam o nome
  const nome = key.length === 1 ? key.toUpperCase() : key;
  return code.startsWith('Numpad') ? `${nome} (numérico)` : nome;
}
