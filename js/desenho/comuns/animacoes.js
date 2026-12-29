/**
 * ANIMAÇÕES DOS INIMIGOS: qual quadro mostrar em cada momento. Vale para todos os
 * que têm animações completas (DESENHOS_ESCULPIDOS, em ../sprites.js).
 *
 * O inimigo guarda o que está fazendo (entidades/inimigoBase.js) e aqui isso
 * vira o nome de uma animação e o número de um quadro. As poses de cada
 * animação ficam nos arquivos de cada inimigo, nesta pasta e em ../avancados/.
 *
 * Nada aqui muda regra do jogo: dano, velocidade e tempos continuam iguais.
 */

import { ACAO, DURACAO_DO_GOLPE, DURACAO_DO_TRANCO } from '../../entidades/inimigoBase.js';
import { limitar } from '../../mapa.js';
import { QUADRO_DO_ESCUDO } from '../avancados/guardiao.js';
import { QUADRO_DA_BESTA } from './armasDosComuns.js';
import { misturar } from '../escultor.js';

const QUADROS_POR_SEGUNDO = { parado: 6, andar: 10, investir: 14, atordoado: 7 };
const DISTANCIA_POR_QUADRO = 2.6; // quanto anda até trocar de quadro: assim o pé não desliza
const DISTANCIA_DO_GALOPE = 4; // o mesmo para o Carneiro correndo, que dá passos maiores

/** Quantos quadros tem cada animação que toca do começo ao fim. */
const QUADROS = {
  golpear: 5,
  tranco: 2,
  recuperar: 4,
  preparoDoLanceiro: 5,
  preparoDoBesteiro: 4,
  badalar: 6,
  preparoDoGuardiao: 4,
  cansacoDoGuardiao: 6,
  preparoDoCarrasco: 16,
  cuteloPreso: 20,
  preparoDoVulto: 7,
  cansacoDoVulto: 6,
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
  const nome = escolherVersaoDoCorpo(escolha.nome, inimigo);
  return { angulo: inimigo.angulo, ...escolha, nome };
}

/** O corpo muda com os ferimentos: o Zumbi perde membros e o Guardião racha. */
export function escolherVersaoDoCorpo(nome, { membrosPerdidos, rachaduras = 0 }) {
  if (rachaduras > 0) return `${nome}Rachado${rachaduras}`;
  return escolherVersaoSemMembros(nome, membrosPerdidos);
}

/** Só o Zumbi perde membros. As versões dele estão em ../avancados/zumbi.js. */
function escolherVersaoSemMembros(nome, membrosPerdidos = 0) {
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

  guardiao(inimigo) {
    const { acao, dados } = inimigo;
    if (acao === ACAO.PREPARAR) {
      // Abaixa-se atrás do escudo na metade do aviso e fica assim até investir.
      const progresso = calcularProgresso(inimigo, dados.tempoPreparando) * 2;
      return { nome: 'preparar', quadro: escolherQuadro(progresso, QUADROS.preparoDoGuardiao) };
    }
    if (acao === ACAO.INVESTIR) return repetir(inimigo, 'investir');
    if (acao === ACAO.RECUPERAR) {
      const progresso = calcularProgresso(inimigo, dados.tempoRecuperando);
      return { nome: 'recuperar', quadro: escolherQuadro(progresso, QUADROS.cansacoDoGuardiao) };
    }
    return null;
  },

  carrasco(inimigo) {
    const { acao, dados } = inimigo;
    if (acao === ACAO.PREPARAR) {
      const progresso = calcularProgresso(inimigo, dados.tempoPreparando);
      return { nome: 'preparar', quadro: escolherQuadro(progresso, QUADROS.preparoDoCarrasco) };
    }
    if (acao === ACAO.RECUPERAR) {
      const progresso = calcularProgresso(inimigo, dados.tempoRecuperando);
      return { nome: 'recuperar', quadro: escolherQuadro(progresso, QUADROS.cuteloPreso) };
    }
    return null;
  },

  vulto(inimigo) {
    const { acao, dados, tempoDoTranco } = inimigo;
    if (acao === ACAO.PREPARAR) {
      const progresso = calcularProgresso(inimigo, dados.tempoPreparando);
      return { nome: 'preparar', quadro: escolherQuadro(progresso, QUADROS.preparoDoVulto) };
    }
    if (acao === ACAO.INVESTIR) return repetir(inimigo, 'investir');
    if (tempoDoTranco > 0) return null;
    if (acao === ACAO.RECUPERAR) {
      const progresso = calcularProgresso(inimigo, dados.tempoRecuperando);
      return { nome: 'recuperar', quadro: escolherQuadro(progresso, QUADROS.cansacoDoVulto) };
    }
    // Não tem pés: o véu ondula com o tempo, e não com a distância andada.
    return repetir(inimigo, 'andar');
  },

  /** Só anda. O incensário gira com os passos. */
  incensario: () => null,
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

/**
 * O escudo do Guardião não gira com a mira, como as armas: fica em pé no chão,
 * ao lado, à frente ou atrás dele, e mostra a face ou as costas.
 * Devolve { imagem, x, y, inclinacao, estaAtras }, com x e y a partir dos pés.
 */
export function posicionarEscudo(inimigo, { quadros }) {
  const { acao, angulo, dados, distanciaAndada } = inimigo;
  const lado = Math.cos(angulo) < 0 ? -1 : 1;
  const paraBaixo = Math.sin(angulo); // -1 = olha para o alto da tela, 1 = para baixo

  if (acao === ACAO.RECUPERAR) {
    // Tomba para o lado e deixa o peito à mostra; no fim, volta para a frente.
    const progresso = calcularProgresso(inimigo, dados.tempoRecuperando);
    const queda = limitar(progresso / 0.18, 0, 1) ** 2;
    const volta = limitar((progresso - 0.88) / 0.12, 0, 1);
    return {
      imagem: quadros[QUADRO_DO_ESCUDO.MEIO_DE_FRENTE],
      x: lado * 12,
      y: 1,
      inclinacao: lado * misturar(0.2, 1.2, queda * (1 - volta)),
      estaAtras: false,
    };
  }

  const pisada = acao === ACAO.PERSEGUIR ? Math.abs(Math.sin(distanciaAndada * 0.3)) : 0;
  let inclinacao = 0;
  if (acao === ACAO.PREPARAR) inclinacao = -0.1;
  if (acao === ACAO.INVESTIR) inclinacao = 0.2;
  const quadro = Math.round(((paraBaixo + 1) / 2) * (quadros.length - 1));
  return {
    imagem: quadros[quadro],
    // De frente ele fica um pouco para o lado, para o elmo aparecer.
    x: Math.cos(angulo) * 9 + lado * Math.abs(paraBaixo) * 4,
    y: paraBaixo * 4 - pisada,
    inclinacao: lado * inclinacao,
    estaAtras: paraBaixo < -0.3,
  };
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

/** Quanto da ação atual já passou, de 0 a 1. */
function calcularProgresso({ tempoDaAcao }, duracao) {
  return 1 - tempoDaAcao / duracao;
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
