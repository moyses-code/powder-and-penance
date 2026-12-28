/**
 * JOGADOR: movimento, mira, disparo, vida e nível.
 */

import { ALTURA_ARENA, EXPERIENCIA, JOGADOR, LARGURA_ARENA, PISTOLA } from '../configuracao.js';
import { MODO_DE_MIRA } from '../entrada.js';
import { moverComColisao, pontoEstaEmParede, temCaminhoLivre } from '../mapa.js';
import { Projetil } from './projeteis.js';

export class Jogador {
  constructor() {
    this.irParaOCentro();
    this.raio = JOGADOR.raio;

    // Atributos que as melhorias podem alterar (ver sistemas/melhorias.js).
    this.vidaMaxima = JOGADOR.vidaMaxima;
    this.velocidade = JOGADOR.velocidade;
    this.alcanceDeColeta = JOGADOR.alcanceDeColeta;
    this.dano = PISTOLA.dano;
    this.tirosPorSegundo = PISTOLA.tirosPorSegundo;
    this.quantidadeDeTiros = 1;
    this.perfuracao = 0; // inimigos que o tiro atravessa
    this.ricochetes = 0; // vezes que o tiro quica na parede

    this.vida = this.vidaMaxima;
    this.nivel = 1;
    this.experiencia = 0;
    this.niveisDasMelhorias = {}; // exemplo: { dano: 2, ricochete: 1 }

    this.anguloDaMira = 0;
    this.modoDeMira = MODO_DE_MIRA.AUTOMATICA;
    this.estaAndando = false;
    this.tempoAteProximoTiro = 0;
    this.tempoInvulneravel = 0;
  }

  irParaOCentro() {
    this.x = LARGURA_ARENA / 2;
    this.y = ALTURA_ARENA / 2;
  }

  atualizar(dt, jogo) {
    this.tempoInvulneravel = Math.max(0, this.tempoInvulneravel - dt);
    this.tempoAteProximoTiro = Math.max(0, this.tempoAteProximoTiro - dt);

    this.mover(dt, jogo.entrada);

    const temAlvo = this.mirar(jogo);
    if (temAlvo && this.tempoAteProximoTiro === 0) this.atirar(jogo);
  }

  mover(dt, entrada) {
    const direcao = entrada.obterMovimento();
    this.estaAndando = direcao.x !== 0 || direcao.y !== 0;
    moverComColisao(this, direcao.x * this.velocidade * dt, direcao.y * this.velocidade * dt);
  }

  /** Aponta a pistola. Devolve false quando não há em que atirar. */
  mirar(jogo) {
    const { entrada } = jogo;
    this.modoDeMira = entrada.obterModoDeMira();

    if (this.modoDeMira === MODO_DE_MIRA.TECLADO) {
      const direcao = entrada.obterDirecaoDoTeclado();
      this.anguloDaMira = Math.atan2(direcao.y, direcao.x);
      return true;
    }

    if (this.modoDeMira === MODO_DE_MIRA.MOUSE) {
      this.apontarPara(entrada.mouse);
      return true;
    }

    const alvo = this.encontrarInimigoMaisProximo(jogo.inimigos);
    if (alvo) this.apontarPara(alvo);
    return alvo !== null;
  }

  apontarPara(ponto) {
    this.anguloDaMira = Math.atan2(ponto.y - this.y, ponto.x - this.x);
  }

  /** Ignora quem está atrás de parede, para não desperdiçar tiros. */
  encontrarInimigoMaisProximo(inimigos) {
    let maisProximo = null;
    let menorDistancia = Infinity;

    for (const inimigo of inimigos) {
      const distancia = Math.hypot(inimigo.x - this.x, inimigo.y - this.y);
      if (distancia < menorDistancia && temCaminhoLivre(this, inimigo, PISTOLA.raioDoTiro)) {
        maisProximo = inimigo;
        menorDistancia = distancia;
      }
    }
    return maisProximo;
  }

  atirar(jogo) {
    this.tempoAteProximoTiro = 1 / this.tirosPorSegundo;

    // Com vários tiros, abre um leque centralizado na mira.
    const aberturaTotal = PISTOLA.aberturaEntreTiros * (this.quantidadeDeTiros - 1);
    const primeiroAngulo = this.anguloDaMira - aberturaTotal / 2;

    // Encostado na parede, o cano ficaria dentro dela: atira do próprio corpo.
    const cano = {
      x: this.x + Math.cos(this.anguloDaMira) * PISTOLA.distanciaDoCano,
      y: this.y + Math.sin(this.anguloDaMira) * PISTOLA.distanciaDoCano,
    };
    const origem = pontoEstaEmParede(cano.x, cano.y) ? this : cano;

    for (let i = 0; i < this.quantidadeDeTiros; i++) {
      jogo.projeteis.push(
        new Projetil({
          x: origem.x,
          y: origem.y,
          angulo: primeiroAngulo + PISTOLA.aberturaEntreTiros * i,
          velocidade: PISTOLA.velocidadeDoTiro,
          duracao: PISTOLA.duracaoDoTiro,
          raio: PISTOLA.raioDoTiro,
          dano: this.dano,
          perfuracao: this.perfuracao,
          ricochetes: this.ricochetes,
          pertenceAoJogador: true,
        }),
      );
    }
  }

  receberDano(quantidade, jogo) {
    if (this.tempoInvulneravel > 0) return;

    this.vida = Math.max(0, this.vida - quantidade);
    this.tempoInvulneravel = JOGADOR.tempoInvulneravel;
    jogo.tremorDeTela = 0.2;
    jogo.soltarParticulas(this.x, this.y, '#d0404a', 10);
  }

  curar(quantidade) {
    this.vida = Math.min(this.vidaMaxima, this.vida + quantidade);
  }

  obterExperienciaNecessaria() {
    return EXPERIENCIA.necessariaNoPrimeiroNivel + EXPERIENCIA.acrescimoPorNivel * (this.nivel - 1);
  }

  podeSubirDeNivel() {
    return this.experiencia >= this.obterExperienciaNecessaria();
  }

  subirDeNivel() {
    this.experiencia -= this.obterExperienciaNecessaria();
    this.nivel += 1;
  }

  obterNivelDaMelhoria(id) {
    return this.niveisDasMelhorias[id] ?? 0;
  }

  receberMelhoria(melhoria) {
    melhoria.aplicar(this);
    this.niveisDasMelhorias[melhoria.id] = this.obterNivelDaMelhoria(melhoria.id) + 1;
  }
}
