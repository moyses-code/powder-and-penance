/**
 * RODADAS: quantos inimigos vêm, quais, onde nascem e quando a rodada acaba.
 *
 * Ciclo: ANUNCIO -> COMBATE -> VITORIA -> ANUNCIO da próxima...
 */

import { INIMIGOS, RODADAS, VETERANO } from '../configuracao.js';
import { criarInimigo } from '../entidades/inimigos.js';
import { MAPAS } from '../mapas.js';
import { centroDoBloco, listarBlocosLivres } from '../mapa.js';

const FASE = {
  ANUNCIO: 'anuncio',
  COMBATE: 'combate',
  VITORIA: 'vitoria',
};

export class Rodadas {
  constructor() {
    this.numero = 0;
    this.vencidas = 0;
    this.anuncio = '';
  }

  iniciarProxima(jogo) {
    this.numero += 1;

    // Troca de mapa a cada tantas rodadas; depois do último, volta ao primeiro.
    const indiceDoMapa = Math.floor((this.numero - 1) / RODADAS.rodadasPorMapa) % MAPAS.length;
    jogo.usarMapa(MAPAS[indiceDoMapa]);
    this.blocosLivres = listarBlocosLivres();

    this.fase = FASE.ANUNCIO;
    this.tempoDaFase = RODADAS.tempoDeAnuncio;
    this.anuncio = `Rodada ${this.numero}`;

    this.aguardando =
      RODADAS.inimigosNaPrimeira + RODADAS.inimigosAMaisPorRodada * (this.numero - 1);
    this.nascimentos = []; // marcas no chão que avisam onde alguém vai nascer
    this.tempoAteProximoGrupo = 0;
  }

  atualizar(dt, jogo) {
    this.tempoDaFase -= dt;

    if (this.fase === FASE.ANUNCIO && this.tempoDaFase <= 0) {
      this.fase = FASE.COMBATE;
      this.anuncio = '';
    } else if (this.fase === FASE.COMBATE) {
      this.atualizarCombate(dt, jogo);
    } else if (this.fase === FASE.VITORIA && this.tempoDaFase <= 0) {
      this.iniciarProxima(jogo);
    }
  }

  atualizarCombate(dt, jogo) {
    this.tempoAteProximoGrupo -= dt;

    // Arena vazia também chama o próximo grupo, para ninguém ficar esperando.
    const arenaVazia = jogo.inimigos.length === 0 && this.nascimentos.length === 0;
    if (this.aguardando > 0 && (this.tempoAteProximoGrupo <= 0 || arenaVazia)) {
      this.marcarNovoGrupo(jogo);
    }

    this.atualizarNascimentos(dt, jogo);

    if (this.contarRestantes(jogo) === 0) this.vencer(jogo);
  }

  marcarNovoGrupo(jogo) {
    const vivos = jogo.inimigos.length + this.nascimentos.length;
    const vagas = Math.max(0, RODADAS.maximoDeInimigosVivos - vivos);
    // Rodadas avançadas trazem grupos maiores, senão demorariam demais.
    const tamanhoDoGrupo = RODADAS.inimigosPorGrupo + Math.floor(this.numero / 2);
    const quantidade = Math.min(tamanhoDoGrupo, this.aguardando, vagas);

    for (let i = 0; i < quantidade; i++) {
      this.nascimentos.push({
        ...this.sortearPosicao(jogo.jogador),
        tipo: this.sortearTipo(),
        tempoRestante: RODADAS.tempoDeAvisoDoNascimento,
      });
    }
    this.aguardando -= quantidade;
    this.tempoAteProximoGrupo = RODADAS.tempoEntreGrupos;
  }

  atualizarNascimentos(dt, jogo) {
    for (const nascimento of this.nascimentos) {
      nascimento.tempoRestante -= dt;
      if (nascimento.tempoRestante > 0) continue;

      const ehVeterano = this.numero >= VETERANO.rodadaInicial && Math.random() < VETERANO.chance;
      jogo.inimigos.push(
        criarInimigo(nascimento.tipo, nascimento.x, nascimento.y, this.numero, ehVeterano),
      );
    }
    this.nascimentos = this.nascimentos.filter(({ tempoRestante }) => tempoRestante > 0);
  }

  /** Sorteia um bloco de chão que não esteja perto demais do jogador. */
  sortearPosicao(jogador) {
    const candidatos = this.blocosLivres
      .map(({ coluna, linha }) => centroDoBloco(coluna, linha))
      .filter(
        ({ x, y }) => Math.hypot(x - jogador.x, y - jogador.y) >= RODADAS.distanciaMinimaDoJogador,
      );
    return candidatos[Math.floor(Math.random() * candidatos.length)];
  }

  /**
   * Sorteio com pesos. Imagine uma régua dividida em pedaços, um por inimigo,
   * com tamanho igual ao peso dele. Sorteamos um ponto e vemos onde caiu.
   */
  sortearTipo() {
    const disponiveis = Object.entries(INIMIGOS).filter(
      ([, dados]) => this.numero >= dados.rodadaInicial,
    );
    const pesoTotal = disponiveis.reduce((soma, [, dados]) => soma + dados.peso, 0);
    let ponto = Math.random() * pesoTotal;

    for (const [tipo, dados] of disponiveis) {
      ponto -= dados.peso;
      if (ponto < 0) return tipo;
    }
    return disponiveis[0][0];
  }

  /** Quem está vivo, quem está nascendo e quem ainda vai aparecer. */
  contarRestantes(jogo) {
    const vivos = jogo.inimigos.filter((inimigo) => inimigo.ativo).length;
    return vivos + this.nascimentos.length + this.aguardando;
  }

  vencer(jogo) {
    this.fase = FASE.VITORIA;
    this.tempoDaFase = RODADAS.tempoDeVitoria;
    this.anuncio = 'Rodada vencida';
    this.vencidas += 1;

    // Nenhuma experiência é perdida, e setas no ar não matam depois da vitória.
    jogo.essencias.forEach((essencia) => {
      essencia.foiAtraida = true;
    });
    jogo.projeteis = jogo.projeteis.filter((projetil) => projetil.pertenceAoJogador);
    jogo.registrarRodadaVencida();
  }
}
