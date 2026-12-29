/**
 * ANIMAÇÕES DOS INIMIGOS: qual quadro mostrar em cada momento. Vale para os três
 * comuns, o Carneiro do Sino, o Coveiro e o Zumbi.
 *
 * O inimigo guarda o que está fazendo (entidades/inimigoBase.js) e aqui isso
 * vira o nome de uma animação e o número de um quadro. As poses de cada
 * animação ficam nos arquivos de cada inimigo, nesta pasta e em ../avancados/.
 *
 * Nada aqui muda regra do jogo: dano, velocidade e tempos continuam iguais.
 */

import { ACAO, DURACAO_DO_GOLPE, DURACAO_DO_TRANCO } from '../../entidades/inimigoBase.js';
import { limitar } from '../../mapa.js';
import { QUADRO_DA_BESTA } from './armasDosComuns.js';
import { misturar } from '../escultor.js';

const QUADROS_POR_SEGUNDO = { parado: 6, investir: 14, atordoado: 7 };
const DISTANCIA_POR_QUADRO = 2.6; // quanto anda até trocar de quadro: assim o pé não desliza
const DISTANCIA_DO_GALOPE = 4; // o mesmo para o Carneiro correndo, que dá passos maiores

/** Quantos quadros tem cada animação que toca do começo ao fim. */
const QUADROS = {
  golpear: 5,
  tranco: 2,
  preparoDoLanceiro: 5,
  preparoDoBesteiro: 4,
  recuperar: 4,
  badalar: 6,
};

/** Distâncias em que o Penitente começa a erguer o facão e termina de erguer. */
const AMEACA = { inicio: 34, fim: 18, niveis: 3 };

/**
 * Partes da recarga, de 0 (acabou de atirar) a 1 (pode atirar de novo).
 * Fica pronta um pouco antes do fim, para o jogador ver a besta carregada.
 */
const RECARGA = { fimDoCoice: 0.09, abaixou: 0.2, puxou: 0.6, encaixouSeta: 0.72, levantou: 0.85 };

/** Devolve { nome, quadro, angulo }. O ângulo diz para que lado o corpo olha. */
export function escolherAnimacao(inimigo, jogador) {
  const escolherAcao = ESCOLHAS[inimigo.tipo];
  const escolha =
    escolherAcao(inimigo, jogador) ?? escolherTranco(inimigo) ?? escolherPassoOuDescanso(inimigo);
  const nome = escolherVersaoSemMembros(escolha.nome, inimigo.membrosPerdidos);
  return { angulo: inimigo.angulo, ...escolha, nome };
}

/** Só o Zumbi perde membros. As versões dele estão em ../avancados/zumbi.js. */
export function escolherVersaoSemMembros(nome, membrosPerdidos = 0) {
  return membrosPerdidos > 0 ? `${nome}Sem${membrosPerdidos}` : nome;
}

/** Nome da animação do que caiu no chão. O braço solto é igual em todas as versões. */
export function escolherAnimacaoDaQueda({ animacao, membrosPerdidos }) {
  if (animacao.startsWith('perderBraco')) return animacao;
  return escolherVersaoSemMembros(animacao, membrosPerdidos);
}

/** Cada função devolve null quando o inimigo não está fazendo nada especial. */
const ESCOLHAS = {
  penitente(inimigo, jogador) {
    if (inimigo.tempoDoGolpe > 0) return escolherGolpe(inimigo);
    if (inimigo.tempoDoTranco > 0) return null;

    // Quanto mais perto do jogador, mais alto o facão.
    const distancia = inimigo.distanciaAte(jogador);
    const ameaca = (AMEACA.inicio - distancia) / (AMEACA.inicio - AMEACA.fim);
    if (ameaca <= 0) return null;
    const nivel = 1 + escolherQuadro(ameaca, AMEACA.niveis);
    return { nome: `ameacar${nivel}`, quadro: contarPassos(inimigo) };
  },

  lanceiro(inimigo) {
    const { acao, tempoDaAcao, tempoDoTranco, dados } = inimigo;
    if (acao === ACAO.PREPARAR) {
      // Chega à pose final na metade do aviso e a segura até a investida.
      const progresso = (1 - tempoDaAcao / dados.tempoPreparando) * 2;
      return { nome: 'preparar', quadro: escolherQuadro(progresso, QUADROS.preparoDoLanceiro) };
    }
    if (acao === ACAO.INVESTIR) return repetir(inimigo, 'investir');
    // O tranco nunca esconde um ataque, só o que vem depois dele.
    if (tempoDoTranco > 0) return null;
    if (acao === ACAO.ATORDOADO) return repetir(inimigo, 'atordoado');
    if (acao === ACAO.RECUPERAR) {
      const progresso = 1 - tempoDaAcao / dados.tempoRecuperando;
      return { nome: 'recuperar', quadro: escolherQuadro(progresso, QUADROS.recuperar) };
    }
    return null;
  },

  besteiro(inimigo) {
    const { acao, tempoDaAcao, dados } = inimigo;
    if (acao === ACAO.PREPARAR) {
      const progresso = (1 - tempoDaAcao / dados.tempoPreparando) * 2;
      return { nome: 'preparar', quadro: escolherQuadro(progresso, QUADROS.preparoDoBesteiro) };
    }
    const recarga = calcularRecarga(inimigo);
    if (recarga < RECARGA.fimDoCoice) {
      return { nome: 'disparar', quadro: escolherQuadro(recarga / RECARGA.fimDoCoice, 2) };
    }
    // Andando, as pernas mandam no corpo e só a besta mostra a recarga.
    const estaPuxando = recarga > RECARGA.abaixou && recarga < RECARGA.puxou;
    if (!estaPuxando || inimigo.estaAndando || inimigo.tempoDoTranco > 0) return null;
    return { nome: 'recarregar', quadro: Math.floor(recarga * 30) % 4 };
  },

  /** O Carneiro. Nem um golpe interrompe a badalada, então o desenho também não. */
  sineiro(inimigo) {
    const { acao, tempoDaAcao, dados } = inimigo;
    if (acao === ACAO.PREPARAR) {
      const progresso = 1 - tempoDaAcao / dados.tempoPreparando;
      return { nome: 'badalar', quadro: escolherQuadro(progresso, QUADROS.badalar) };
    }
    if (inimigo.tempoDoTranco > 0 || !inimigo.estaFugindo) return null;
    return { nome: 'correr', quadro: contarPassos(inimigo, DISTANCIA_DO_GALOPE) };
  },

  /** Quem mostra o que ele está fazendo é a pá (ver posicionarPa). */
  coveiro: () => null,

  zumbi(inimigo, jogador) {
    if (inimigo.tempoDoGolpe > 0) return escolherGolpe(inimigo);
    if (inimigo.tempoDoTranco > 0 || !inimigo.estaAndando) return null;
    return { nome: escolherAlturaDoBraco(inimigo, jogador), quadro: contarPassos(inimigo) };
  },
};

function escolherGolpe({ tempoDoGolpe, anguloDoGolpe }) {
  const progresso = 1 - tempoDoGolpe / DURACAO_DO_GOLPE;
  // Encostado no jogador ele muda de lado a todo instante; o golpe não pode mudar no meio.
  const angulo = anguloDoGolpe;
  return { nome: 'golpear', quadro: escolherQuadro(progresso, QUADROS.golpear), angulo };
}

/** O Zumbi estica o braço para cima, para a frente ou para baixo, onde o jogador está. */
function escolherAlturaDoBraco(inimigo, jogador) {
  const INCLINACAO = 0.5; // em radianos: a partir daqui o braço sobe ou desce
  const altura = Math.atan2(jogador.y - inimigo.y, Math.abs(jogador.x - inimigo.x));
  if (altura < -INCLINACAO) return 'andarParaCima';
  return altura > INCLINACAO ? 'andarParaBaixo' : 'andar';
}

function escolherTranco({ tempoDoTranco, trancoParaTras }) {
  if (tempoDoTranco === 0) return null;
  const progresso = 1 - tempoDoTranco / DURACAO_DO_TRANCO;
  return {
    nome: trancoParaTras ? 'trancoParaTras' : 'trancoParaFrente',
    quadro: escolherQuadro(progresso, QUADROS.tranco),
  };
}

function escolherPassoOuDescanso(inimigo) {
  if (!inimigo.estaAndando) return repetir(inimigo, 'parado');
  return { nome: 'andar', quadro: contarPassos(inimigo) };
}

/* ==================== ARMAS ==================== */

/**
 * Onde a arma está em relação à mão: { imagem, angulo, avanco }. O avanço é
 * para a frente, na direção em que a arma aponta; negativo é puxada para trás.
 */
export function posicionarArma(inimigo, { imagem, quadros, poses }) {
  if (inimigo.tipo === 'lanceiro') return { imagem, ...posicionarLanca(inimigo) };
  if (inimigo.tipo === 'coveiro') return { imagem, ...posicionarPa(inimigo, poses) };
  return posicionarBesta(inimigo, quadros);
}

function posicionarLanca({ acao, angulo, tempoDaAcao, dados }) {
  const RECUO = -7;
  const ESTOCADA = 4;
  if (acao === ACAO.PREPARAR) {
    const progresso = limitar((1 - tempoDaAcao / dados.tempoPreparando) * 2, 0, 1);
    return { angulo, avanco: RECUO * progresso };
  }
  if (acao === ACAO.INVESTIR) return { angulo, avanco: ESTOCADA };
  if (acao === ACAO.RECUPERAR) {
    return { angulo, avanco: ESTOCADA * (tempoDaAcao / dados.tempoRecuperando) };
  }
  if (acao === ACAO.ATORDOADO) return { angulo: baixarParaOChao(angulo, 0.6), avanco: 0 };
  return { angulo, avanco: 0 };
}

/** A pá sempre fica de um lado ou do outro, sem apontar para o jogador. */
function posicionarPa(inimigo, poses) {
  const olhaParaDireita = Math.cos(inimigo.angulo) >= 0;
  const angulo = calcularAnguloDaPa(inimigo, poses);
  return { angulo: olhaParaDireita ? angulo : Math.PI - angulo, avanco: 0 };
}

/**
 * A pá descansa no ombro, passa por cima da cabeça e bate no chão no instante
 * em que os zumbis começam a sair. Depois volta para o ombro.
 */
function calcularAnguloDaPa({ acao, tempoDaAcao, dados }, { noOmbro, noChao }) {
  const DURACAO_DA_DESCIDA = 0.24;
  const DURACAO_DA_VOLTA = 0.26;
  const IMPULSO = 0.22; // recuo antes do golpe, em radianos

  if (acao === ACAO.PREPARAR) {
    const tempoDeImpulso = dados.tempoPreparando - DURACAO_DA_DESCIDA;
    const puxada = Math.min(1, (dados.tempoPreparando - tempoDaAcao) / tempoDeImpulso);
    const inicio = noOmbro - IMPULSO * puxada;
    const descida = Math.max(0, 1 - tempoDaAcao / DURACAO_DA_DESCIDA);
    // Ao cubo: começa devagar e chega ao chão com força.
    return misturar(inicio, noChao, descida ** 3);
  }
  if (acao === ACAO.RECUPERAR) {
    const volta = Math.max(0, 1 - tempoDaAcao / DURACAO_DA_VOLTA);
    return misturar(noChao, noOmbro, volta);
  }
  return noOmbro;
}

/** Coice, abaixa, puxa a corda, encaixa a seta e levanta. */
function posicionarBesta(inimigo, quadros) {
  const { angulo } = inimigo;
  const recarga = inimigo.acao === ACAO.PREPARAR ? 1 : calcularRecarga(inimigo);
  const { fimDoCoice, abaixou, puxou, encaixouSeta, levantou } = RECARGA;

  if (recarga < fimDoCoice) {
    const coice = 1 - recarga / fimDoCoice;
    return { imagem: quadros[QUADRO_DA_BESTA.SOLTA], angulo, avanco: -4 * coice };
  }
  if (recarga < abaixou) {
    const parte = (recarga - fimDoCoice) / (abaixou - fimDoCoice);
    const imagem = quadros[QUADRO_DA_BESTA.SOLTA];
    return { imagem, angulo: baixarParaOChao(angulo, parte), avanco: 0 };
  }
  if (recarga < puxou) {
    const parte = (recarga - abaixou) / (puxou - abaixou);
    const etapas = [QUADRO_DA_BESTA.SOLTA, QUADRO_DA_BESTA.PUXANDO, QUADRO_DA_BESTA.QUASE_PUXADA];
    const imagem = quadros[etapas[escolherQuadro(parte, etapas.length)]];
    return { imagem, angulo: baixarParaOChao(angulo, 1), avanco: 0 };
  }
  if (recarga < encaixouSeta) {
    const imagem = quadros[QUADRO_DA_BESTA.SEM_SETA];
    return { imagem, angulo: baixarParaOChao(angulo, 1), avanco: 0 };
  }
  const parte = limitar((recarga - encaixouSeta) / (levantou - encaixouSeta), 0, 1);
  const imagem = quadros[QUADRO_DA_BESTA.PRONTA];
  return { imagem, angulo: baixarParaOChao(angulo, 1 - parte), avanco: 0 };
}

/** Gira a arma da mira (parte 0) até a frente dos pés (parte 1), sem trocar de lado. */
function baixarParaOChao(angulo, parte) {
  const INCLINACAO_NO_CHAO = 1.05;
  const olhaParaDireita = Math.cos(angulo) >= 0;
  // Altura da mira como se ele olhasse para a direita: positivo aponta para baixo.
  const alturaDaMira = Math.asin(Math.sin(angulo));
  const novaAltura = misturar(alturaDaMira, INCLINACAO_NO_CHAO, parte);
  return olhaParaDireita ? novaAltura : Math.PI - novaAltura;
}

/* ==================== CONTAS ==================== */

function calcularRecarga({ tempoAteDisparo, dados }) {
  return 1 - tempoAteDisparo / dados.tempoEntreDisparos;
}

/** Progresso de 0 a 1 vira o número de um quadro, sem passar do último. */
function escolherQuadro(progresso, quantidade) {
  return limitar(Math.floor(progresso * quantidade), 0, quantidade - 1);
}

function repetir({ idade }, nome) {
  return { nome, quadro: Math.floor(idade * QUADROS_POR_SEGUNDO[nome]) };
}

function contarPassos({ distanciaAndada }, distanciaPorQuadro = DISTANCIA_POR_QUADRO) {
  return Math.floor(distanciaAndada / distanciaPorQuadro);
}
