/**
 * EFEITOS DO TIRO: o que as melhorias das trilhas fazem quando um projétil do
 * jogador acerta alguém. Quem ainda não tem a melhoria não sente diferença.
 *
 * Os valores ficam no jogador e são alterados em sistemas/melhorias.js.
 */

/** Fogo cruzado: tempo para as duas pistolas acertarem o mesmo inimigo. */
const DURACAO_DA_MARCA = 1.5;
/** Supressão: quanto o atraso dura depois de cada tiro. */
const DURACAO_DO_ATRASO = 0.6;
/** Contra a parede: tempo que o inimigo tem para bater nela depois do tiro. */
const DURACAO_DO_ARREMESSO = 0.25;

const OUTRA_MAO = { direita: 'esquerda', esquerda: 'direita' };

/** Chamado por Projetil no lugar de ferir o inimigo diretamente. */
export function acertarComTiro(projetil, inimigo, jogo) {
  const { jogador } = jogo;
  const dano = projetil.dano * calcularBonusContra(inimigo, projetil, jogador);

  const vidaAntes = inimigo.vida;
  inimigo.receberDano(dano, projetil.obterAngulo(), jogo, projetil.empurrao);
  const foiBloqueado = inimigo.vida === vidaAntes; // pelo escudo do Guardião
  if (foiBloqueado || !inimigo.ativo) return;

  if (projetil.mao) inimigo.marcasDasPistolas[projetil.mao] = DURACAO_DA_MARCA;
  if (jogador.ritmoDaSupressao < 1) {
    inimigo.deixarLento(jogador.ritmoDaSupressao, DURACAO_DO_ATRASO);
  }
  if (jogador.danoContraParede > 0) {
    inimigo.arremessar(jogador.dano * jogador.danoContraParede, DURACAO_DO_ARREMESSO);
  }
}

/** 1 = dano normal; 1.5 = metade a mais. */
function calcularBonusContra(inimigo, projetil, jogador) {
  let bonus = 1;

  const levouTiroDaOutra = inimigo.marcasDasPistolas[OUTRA_MAO[projetil.mao]] > 0;
  if (levouTiroDaOutra) bonus += jogador.bonusDoFogoCruzado;

  const ehEspecial = inimigo.ehAvancado || inimigo.ehVeterano;
  if (ehEspecial) bonus += jogador.bonusDoTrofeu;

  return bonus;
}
