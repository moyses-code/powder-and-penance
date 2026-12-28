/**
 * RECORDE: maior número de rodadas vencidas, guardado no navegador.
 *
 * O localStorage pode estar bloqueado (aba anônima, por exemplo). Nesse caso
 * o jogo continua funcionando, apenas sem lembrar do recorde depois.
 */

/**
 * Usa o primeiro nome do jogo de propósito: trocar esta chave apagaria o
 * recorde de quem já jogou.
 */
const CHAVE = 'abadia-dos-esquecidos:recorde';

export function lerRecorde() {
  try {
    return Number(localStorage.getItem(CHAVE)) || 0;
  } catch {
    return 0;
  }
}

export function salvarRecorde(rodadasVencidas) {
  try {
    localStorage.setItem(CHAVE, String(rodadasVencidas));
  } catch {
    console.warn('Não foi possível salvar o recorde neste navegador.');
  }
}
