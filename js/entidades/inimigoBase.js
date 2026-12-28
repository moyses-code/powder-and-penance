/**
 * INIMIGO (base): o que é comum a todos: vida, dano, movimento e efeitos.
 *
 * Cada tipo herda desta classe e escreve só o próprio comportamento em agir().
 *  - tipos comuns: inimigos.js
 *  - tipos avançados, da rodada 6 em diante: inimigosAvancados.js
 */

import {
  FERVOR,
  INIMIGOS,
  INIMIGOS_AVANCADOS,
  INVOCADOS,
  RODADAS,
  VETERANO,
} from '../configuracao.js';
import { moverComColisao } from '../mapa.js';
import { Essencia } from './essencias.js';

export const FORCA_DO_EMPURRAO = 55;
const DURACAO_DO_PISCAR = 0.08;
const TODOS_OS_INIMIGOS = { ...INIMIGOS, ...INIMIGOS_AVANCADOS, ...INVOCADOS };

/** O que um inimigo pode estar fazendo. Penitentes só perseguem. */
export const ACAO = {
  PERSEGUIR: 'perseguir',
  PREPARAR: 'preparar',
  INVESTIR: 'investir',
  RECUPERAR: 'recuperar',
  ATORDOADO: 'atordoado',
};

export class Inimigo {
  constructor(tipo, x, y, rodada, ehVeterano) {
    const dados = TODOS_OS_INIMIGOS[tipo];
    const rodadasDeAperto = Math.max(0, rodada - RODADAS.rodadaDoAperto);
    const forcaDeVida =
      (1 + RODADAS.aumentoDeVida * (rodada - 1)) * RODADAS.apertoDeVida ** rodadasDeAperto;
    const forcaDeDano =
      (1 + RODADAS.aumentoDeDano * (rodada - 1)) * RODADAS.apertoDeDano ** rodadasDeAperto;

    this.tipo = tipo;
    this.dados = dados;
    this.ehVeterano = ehVeterano;
    this.ehAvancado = tipo in INIMIGOS_AVANCADOS;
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
    this.rota = null; // caminho que está seguindo para contornar (ver navegacao.js)
    this.tempoPiscando = 0;
    this.tempoDeFervor = 0; // reforço dado pelo sino do Sineiro

    // Efeitos das habilidades do jogador (ver habilidades.js).
    this.tempoDerrubado = 0; // caído, não age nem fere
    this.tempoLento = 0;
    this.ritmo = 1; // velocidade com que age enquanto está lento

    this.acao = ACAO.PERSEGUIR;
    this.tempoDaAcao = 0; // quanto falta para a ação atual acabar
  }

  atualizar(dt, jogo) {
    this.tempoPiscando = Math.max(0, this.tempoPiscando - dt);
    this.tempoDeFervor = Math.max(0, this.tempoDeFervor - dt);
    this.tempoDerrubado = Math.max(0, this.tempoDerrubado - dt);
    this.tempoLento = Math.max(0, this.tempoLento - dt);

    this.aplicarEmpurrao(dt);
    if (this.estaDerrubado()) return;

    // Para quem está lento o tempo passa mais devagar. Assim tudo que ele faz
    // demora mais: andar, preparar o ataque e investir.
    const dtDaAcao = this.tempoLento > 0 ? dt * this.ritmo : dt;
    this.tempoDaAcao = Math.max(0, this.tempoDaAcao - dtDaAcao);
    this.agir(dtDaAcao, jogo);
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

  estaDerrubado() {
    return this.tempoDerrubado > 0;
  }

  /** Cai no chão e perde o ataque que estava preparando. */
  derrubar(duracao) {
    this.tempoDerrubado = duracao;
    const estavaAtacando = this.acao === ACAO.PREPARAR || this.acao === ACAO.INVESTIR;
    if (estavaAtacando) this.interromperAtaque();
  }

  interromperAtaque() {
    this.mudarAcao(ACAO.PERSEGUIR);
  }

  /** O buraco negro chama isto a cada passo; ao sair dele, o efeito acaba logo. */
  deixarLento(ritmo) {
    const DURACAO = 0.1;
    this.ritmo = ritmo;
    this.tempoLento = DURACAO;
  }

  perseguir(dt, jogo) {
    const direcao = jogo.navegacao.obterDirecao(this, jogo.jogador, dt);
    this.andar(direcao, this.obterVelocidade(), dt);
    this.angulo = Math.atan2(direcao.y, direcao.x);
  }

  obterVelocidade() {
    return this.velocidade * (this.tempoDeFervor > 0 ? FERVOR.multiplicadorDeVelocidade : 1);
  }

  andar(direcao, velocidade, dt) {
    this.deslocar(direcao.x * velocidade * dt, direcao.y * velocidade * dt);
  }

  /** Todo movimento passa por aqui. O Vulto troca esta parte para ignorar paredes. */
  deslocar(x, y) {
    moverComColisao(this, x, y);
  }

  aplicarEmpurrao(dt) {
    this.deslocar(this.empurrao.x * dt, this.empurrao.y * dt);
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

  /** Falso quando nenhum ataque o fere. A mira automática ignora esses. */
  podeSerFerido() {
    return true;
  }

  receberDano(quantidade, anguloDoAtaque, jogo, forcaDoEmpurrao = FORCA_DO_EMPURRAO) {
    if (!this.ativo) return;

    this.vida -= quantidade * (this.tempoDeFervor > 0 ? FERVOR.multiplicadorDeDanoRecebido : 1);
    this.tempoPiscando = DURACAO_DO_PISCAR;
    this.empurrao.x = Math.cos(anguloDoAtaque) * forcaDoEmpurrao;
    this.empurrao.y = Math.sin(anguloDoAtaque) * forcaDoEmpurrao;
    jogo.soltarParticulas(this.x, this.y, '#d8cfb0', 3);

    jogo.tocarSom('acerto', { x: this.x, classe: jogo.jogador.classe.id });
    if (this.vida <= 0) this.morrer(jogo);
  }

  morrer(jogo) {
    this.ativo = false;
    jogo.tocarSom('morteDeInimigo', { x: this.x });
    jogo.registrarMorte(this);
    if (this.experiencia > 0) {
      jogo.essencias.push(new Essencia(this.x, this.y, this.experiencia));
    }
    jogo.soltarParticulas(this.x, this.y, '#8a8f7c', 12);
  }
}
