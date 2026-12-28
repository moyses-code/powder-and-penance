/**
 * PREFERÊNCIAS: escolhas da tela de configurações, guardadas no navegador.
 *
 * Para criar uma nova, dê um valor padrão a ela em PADRAO e adicione os controles
 * na tela de configurações, em index.html.
 */

const CHAVE = 'powder-and-penance:preferencias';

/** Para onde o Laço da Classic é lançado. */
export const DIRECAO_DO_LACO = {
  MIRA: 'mira', // para onde o jogador aponta com o mouse ou as setas
  MOVIMENTO: 'movimento', // para onde ele está andando
};

const PADRAO = {
  direcaoDoLaco: DIRECAO_DO_LACO.MIRA,
  teclaDoPoder: { codigo: 'Space', nome: 'Espaço' }, // ver teclas.js
  // Volumes em porcentagem. O mudo é separado para não perder o volume escolhido.
  volumeDaMusica: 100,
  musicaMuda: false,
  volumeDosEfeitos: 100,
  efeitosMudos: false,
};

export function lerPreferencias() {
  try {
    // O que não estiver salvo fica com o valor padrão.
    return { ...PADRAO, ...JSON.parse(localStorage.getItem(CHAVE)) };
  } catch {
    return { ...PADRAO };
  }
}

export function salvarPreferencias(preferencias) {
  try {
    localStorage.setItem(CHAVE, JSON.stringify(preferencias));
  } catch {
    console.warn('Não foi possível salvar as configurações neste navegador.');
  }
}
