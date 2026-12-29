/**
 * INIMIGOS COMUNS: Penitente, Lanceiro e Besteiro.
 *
 * Para criar um inimigo novo, use o mesmo nome (por exemplo, "monge") em todas
 * as listas abaixo. Primeiro a de um inimigo comum, depois a de um avançado:
 *   1. números: INIMIGOS ou INIMIGOS_AVANCADOS, em configuracao.js. Só com isto
 *      ele já entra no sorteio das rodadas e no manual, então faça também 2 e 3
 *   2. comportamento: crie a classe e registre em CLASSES_POR_TIPO, neste
 *      arquivo, ou em CLASSES_AVANCADAS, em inimigosAvancados.js
 *   3. desenho: crie a função e registre em DESENHOS_DOS_AVANCADOS, em
 *      desenho/inimigosAvancados.js. É o jeito simples e serve para qualquer
 *      inimigo. Sem o registro, o jogo não abre
 *   4. se quiser, arma e brilho dos olhos: ARMAS_DOS_AVANCADOS e
 *      OLHOS_DOS_AVANCADOS, no mesmo arquivo
 *   5. se quiser animações completas, como as destes três, do Carneiro e do
 *      Coveiro: em vez do passo 3, copie um arquivo de desenho/comuns/ e
 *      registre em DESENHOS_ESCULPIDOS e OLHOS, em desenho/sprites.js, e em
 *      ESCOLHAS, em desenho/comuns/animacoes.js
 */

import { moverComColisao, temCaminhoLivre } from '../mapa.js';
import { ACAO, FORCA_DO_EMPURRAO, Inimigo } from './inimigoBase.js';
import { CLASSES_AVANCADAS } from './inimigosAvancados.js';
import { Projetil } from './projeteis.js';
import { Queda } from './quedas.js';

/** Parte da vida em que o Zumbi perde o primeiro braço e o segundo. */
const VIDA_AO_PERDER_BRACO = [0.7, 0.4];

/** Anda até o jogador. Sozinho é fácil; o perigo é ser cercado. */
class Penitente extends Inimigo {
  agir(dt, jogo) {
    this.perseguir(dt, jogo);
  }
}

/**
 * Erguido pelo Coveiro. Persegue igual ao Penitente e cai junto com quem o
 * ergueu (ver Coveiro, em inimigosAvancados.js).
 */
class Zumbi extends Penitente {
  constructor(...argumentos) {
    super(...argumentos);
    this.mestre = null; // o Coveiro que o ergueu; quem preenche é Rodadas
    this.vidaInicial = this.vida;
    this.membrosPerdidos = 0; // só visual: 1 = sem um braço, 2 = sem os dois
  }

  receberDano(...argumentos) {
    super.receberDano(...argumentos);
    if (this.ativo) this.soltarMembros(argumentos[2]);
  }

  /** Só aparência: sem os braços ele continua com a mesma força e velocidade. */
  soltarMembros(jogo) {
    const parteDaVida = this.vida / this.vidaInicial;
    const perdas = VIDA_AO_PERDER_BRACO.filter((limite) => parteDaVida <= limite).length;
    while (this.membrosPerdidos < perdas) {
      this.membrosPerdidos++;
      jogo.quedas.push(new Queda(this, `perderBraco${this.membrosPerdidos}`));
    }
  }

  /** Vira pó quando o Coveiro que o ergueu morre. Não vale como abate do jogador. */
  virarPo(jogo) {
    if (!this.ativo) return;
    this.ativo = false;
    jogo.quedas.push(new Queda(this, 'virarPo'));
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
          jogo.tocarSom('investida', { x: this.x });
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
      jogo.tocarSom('avisoDeInvestida', { x: this.x });
    } else {
      this.perseguir(dt, jogo);
    }
  }

  investir(dt, jogo) {
    const inicio = { x: this.x, y: this.y };
    const direcao = { x: Math.cos(this.angulo), y: Math.sin(this.angulo) };
    this.andar(direcao, this.dados.velocidadeDaInvestida, dt);
    jogo.soltarPoeira(this.x - direcao.x * 4, this.y + 6);

    // Se andou bem menos do que deveria, é porque a parede segurou.
    const avancoEsperado = this.dados.velocidadeDaInvestida * dt;
    const bateuNaParede = this.distanciaAte(inicio) < avancoEsperado * 0.5;

    if (bateuNaParede) {
      this.mudarAcao(ACAO.ATORDOADO, this.dados.tempoAtordoado);
      jogo.soltarParticulas(this.x, this.y, '#aab39f', 8);
      jogo.tocarSom('batidaNaParede', { x: this.x });
    } else if (this.tempoDaAcao === 0) {
      this.mudarAcao(ACAO.RECUPERAR, this.dados.tempoRecuperando);
    }
  }

  receberDano(quantidade, anguloDoAtaque, jogo, forcaDoEmpurrao = FORCA_DO_EMPURRAO) {
    const multiplicador =
      this.acao === ACAO.ATORDOADO ? this.dados.multiplicadorDeDanoAtordoado : 1;
    super.receberDano(quantidade * multiplicador, anguloDoAtaque, jogo, forcaDoEmpurrao);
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
      jogo.tocarSom('armarBesta', { x: this.x });
    } else if (distancia < this.dados.distanciaMinima) {
      const paraLonge = { x: -Math.cos(this.angulo), y: -Math.sin(this.angulo) };
      this.andar(paraLonge, this.obterVelocidade(), dt);
    }
  }

  disparar(jogo) {
    jogo.tocarSom('tiroDeBesta', { x: this.x });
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
  zumbi: Zumbi,
  ...CLASSES_AVANCADAS,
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
      if (a.atravessaParedes || b.atravessaParedes) continue;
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
