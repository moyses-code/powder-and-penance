/**
 * INIMIGOS
 *
 * "Inimigo" tem o que é comum a todos (vida, dano, movimento). Cada tipo
 * herda dessa classe e escreve só o próprio comportamento em agir().
 *
 * Para criar um inimigo novo:
 *   1. adicione os números dele em configuracao.js
 *   2. crie a classe aqui e registre em CLASSES_POR_TIPO
 *   3. desenhe o sprite em desenho/sprites.js
 */

import { INIMIGOS, RODADAS, VETERANO } from '../configuracao.js';
import { moverComColisao, temCaminhoLivre } from '../mapa.js';
import { Essencia } from './essencias.js';
import { Projetil } from './projeteis.js';

const FORCA_DO_EMPURRAO = 55;
const DURACAO_DO_PISCAR = 0.08;

/** O que lanceiro e besteiro podem estar fazendo. */
export const ACAO = {
  PERSEGUIR: 'perseguir',
  PREPARAR: 'preparar',
  INVESTIR: 'investir',
  RECUPERAR: 'recuperar',
  ATORDOADO: 'atordoado',
};

class Inimigo {
  constructor(tipo, x, y, rodada, ehVeterano) {
    const dados = INIMIGOS[tipo];
    const forcaDeVida = 1 + RODADAS.aumentoDeVida * (rodada - 1);
    const forcaDeDano = 1 + RODADAS.aumentoDeDano * (rodada - 1);

    this.tipo = tipo;
    this.dados = dados;
    this.ehVeterano = ehVeterano;
    this.x = x;
    this.y = y;
    this.raio = dados.raio;

    this.vida = dados.vida * forcaDeVida;
    this.dano = Math.round(dados.dano * forcaDeDano);
    this.velocidade = dados.velocidade;
    this.experiencia = dados.experiencia;
    if (ehVeterano) {
      this.vida *= VETERANO.multiplicadorDeVida;
      this.velocidade *= VETERANO.multiplicadorDeVelocidade;
      this.experiencia *= VETERANO.multiplicadorDeExperiencia;
    }

    this.ativo = true;
    this.angulo = 0; // para onde a arma aponta
    this.empurrao = { x: 0, y: 0 };
    this.tempoDeDesvio = 0; // quanto falta contornando uma parede (ver navegacao.js)
    this.tempoPiscando = 0;

    this.acao = ACAO.PERSEGUIR;
    this.tempoDaAcao = 0; // quanto falta para a ação atual acabar
  }

  atualizar(dt, jogo) {
    this.tempoPiscando = Math.max(0, this.tempoPiscando - dt);
    this.tempoDaAcao = Math.max(0, this.tempoDaAcao - dt);

    this.aplicarEmpurrao(dt);
    this.agir(dt, jogo);
    this.ferirAoEncostar(jogo);
  }

  /** Cada tipo de inimigo escreve o seu. */
  agir() {
    throw new Error(`O inimigo "${this.tipo}" precisa implementar agir().`);
  }

  mudarAcao(acao, duracao = 0) {
    this.acao = acao;
    this.tempoDaAcao = duracao;
  }

  perseguir(dt, jogo) {
    const direcao = jogo.navegacao.obterDirecao(this, jogo.jogador, dt);
    this.andar(direcao, this.velocidade, dt);
    this.angulo = Math.atan2(direcao.y, direcao.x);
  }

  andar(direcao, velocidade, dt) {
    moverComColisao(this, direcao.x * velocidade * dt, direcao.y * velocidade * dt);
  }

  aplicarEmpurrao(dt) {
    moverComColisao(this, this.empurrao.x * dt, this.empurrao.y * dt);
    const atrito = Math.max(0, 1 - 10 * dt);
    this.empurrao.x *= atrito;
    this.empurrao.y *= atrito;
  }

  ferirAoEncostar(jogo) {
    const { jogador } = jogo;
    if (this.distanciaAte(jogador) < this.raio + jogador.raio) {
      jogador.receberDano(this.dano, jogo);
    }
  }

  distanciaAte(ponto) {
    return Math.hypot(ponto.x - this.x, ponto.y - this.y);
  }

  receberDano(quantidade, anguloDoTiro, jogo) {
    if (!this.ativo) return;

    this.vida -= quantidade;
    this.tempoPiscando = DURACAO_DO_PISCAR;
    this.empurrao.x = Math.cos(anguloDoTiro) * FORCA_DO_EMPURRAO;
    this.empurrao.y = Math.sin(anguloDoTiro) * FORCA_DO_EMPURRAO;
    jogo.soltarParticulas(this.x, this.y, '#d8cfb0', 3);

    if (this.vida <= 0) this.morrer(jogo);
  }

  morrer(jogo) {
    this.ativo = false;
    jogo.essencias.push(new Essencia(this.x, this.y, this.experiencia));
    jogo.soltarParticulas(this.x, this.y, '#8a8f7c', 12);
  }
}

/** Anda até o jogador. Sozinho é fácil; o perigo é ser cercado. */
class Penitente extends Inimigo {
  agir(dt, jogo) {
    this.perseguir(dt, jogo);
  }
}

/**
 * Para, avisa e investe em linha reta. A direção é travada no aviso, então
 * dá para desviar. Se bater na parede, fica atordoado e recebe dano dobrado.
 */
class Lanceiro extends Inimigo {
  agir(dt, jogo) {
    switch (this.acao) {
      case ACAO.PERSEGUIR:
        this.procurarAtaque(dt, jogo);
        break;
      case ACAO.PREPARAR:
        if (this.tempoDaAcao === 0) {
          this.mudarAcao(ACAO.INVESTIR, this.dados.tempoInvestindo);
        }
        break;
      case ACAO.INVESTIR:
        this.investir(dt, jogo);
        break;
      default: // RECUPERAR e ATORDOADO: só espera o tempo passar
        if (this.tempoDaAcao === 0) this.mudarAcao(ACAO.PERSEGUIR);
    }
  }

  procurarAtaque(dt, jogo) {
    const { jogador } = jogo;
    const podeAtacar =
      this.distanciaAte(jogador) < this.dados.distanciaDeAtaque &&
      temCaminhoLivre(this, jogador, this.raio);

    if (podeAtacar) {
      this.angulo = Math.atan2(jogador.y - this.y, jogador.x - this.x);
      this.mudarAcao(ACAO.PREPARAR, this.dados.tempoPreparando);
    } else {
      this.perseguir(dt, jogo);
    }
  }

  investir(dt, jogo) {
    const inicio = { x: this.x, y: this.y };
    const direcao = { x: Math.cos(this.angulo), y: Math.sin(this.angulo) };
    this.andar(direcao, this.dados.velocidadeDaInvestida, dt);

    // Se andou bem menos do que deveria, é porque a parede segurou.
    const avancoEsperado = this.dados.velocidadeDaInvestida * dt;
    const bateuNaParede = this.distanciaAte(inicio) < avancoEsperado * 0.5;

    if (bateuNaParede) {
      this.mudarAcao(ACAO.ATORDOADO, this.dados.tempoAtordoado);
      jogo.soltarParticulas(this.x, this.y, '#aab39f', 8);
    } else if (this.tempoDaAcao === 0) {
      this.mudarAcao(ACAO.RECUPERAR, this.dados.tempoRecuperando);
    }
  }

  receberDano(quantidade, anguloDoTiro, jogo) {
    const multiplicador =
      this.acao === ACAO.ATORDOADO ? this.dados.multiplicadorDeDanoAtordoado : 1;
    super.receberDano(quantidade * multiplicador, anguloDoTiro, jogo);
  }
}

/** Mantém distância e atira. As setas param nas paredes. */
class Besteiro extends Inimigo {
  constructor(...argumentos) {
    super(...argumentos);
    this.tempoAteDisparo = this.dados.tempoEntreDisparos / 2;
  }

  agir(dt, jogo) {
    this.tempoAteDisparo = Math.max(0, this.tempoAteDisparo - dt);

    if (this.acao === ACAO.PREPARAR) {
      if (this.tempoDaAcao === 0) this.disparar(jogo);
      return;
    }

    const { jogador } = jogo;
    const distancia = this.distanciaAte(jogador);
    // A folga evita que ele pare para atirar por uma fresta onde nada passa.
    const enxergaJogador = temCaminhoLivre(this, jogador, this.raio);

    if (!enxergaJogador || distancia > this.dados.distanciaMaxima) {
      this.perseguir(dt, jogo);
      return;
    }

    this.angulo = Math.atan2(jogador.y - this.y, jogador.x - this.x);
    if (this.tempoAteDisparo === 0) {
      this.mudarAcao(ACAO.PREPARAR, this.dados.tempoPreparando);
    } else if (distancia < this.dados.distanciaMinima) {
      const paraLonge = { x: -Math.cos(this.angulo), y: -Math.sin(this.angulo) };
      this.andar(paraLonge, this.velocidade, dt);
    }
  }

  disparar(jogo) {
    jogo.projeteis.push(
      new Projetil({
        x: this.x,
        y: this.y,
        angulo: this.angulo,
        velocidade: this.dados.velocidadeDaSeta,
        duracao: 4,
        raio: 2,
        dano: this.dano,
        pertenceAoJogador: false,
      }),
    );
    this.tempoAteDisparo = this.dados.tempoEntreDisparos;
    this.mudarAcao(ACAO.PERSEGUIR);
  }
}

const CLASSES_POR_TIPO = {
  penitente: Penitente,
  lanceiro: Lanceiro,
  besteiro: Besteiro,
};

export function criarInimigo(tipo, x, y, rodada, ehVeterano) {
  const Classe = CLASSES_POR_TIPO[tipo];
  return new Classe(tipo, x, y, rodada, ehVeterano);
}

/** Afasta inimigos sobrepostos, para o grupo não virar um inimigo só. */
export function separarInimigos(inimigos) {
  for (let i = 0; i < inimigos.length; i++) {
    for (let j = i + 1; j < inimigos.length; j++) {
      const a = inimigos[i];
      const b = inimigos[j];
      const distanciaX = b.x - a.x;
      const distanciaY = b.y - a.y;
      const distancia = Math.hypot(distanciaX, distanciaY);
      const sobreposicao = a.raio + b.raio - distancia;
      if (sobreposicao <= 0 || distancia === 0) continue;

      // Corrige só uma parte por passo: o movimento fica suave, sem tremer.
      const ajuste = (sobreposicao * 0.25) / distancia;
      moverComColisao(a, -distanciaX * ajuste, -distanciaY * ajuste);
      moverComColisao(b, distanciaX * ajuste, distanciaY * ajuste);
    }
  }
}
