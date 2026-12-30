/**
 * RODADAS: quantos inimigos vêm, quais, onde nascem e quando a rodada acaba.
 *
 * Ciclo: ANUNCIO -> COMBATE -> VITORIA -> ANUNCIO da próxima...
 *
 * Na última rodada de cada mapa, em vez de VITORIA vem PORTA (espera o jogador
 * ir até ela, sem limite de tempo) e TRAVESSIA (ele entra e o mapa muda).
 */

import {
  DESPERTAR,
  INIMIGOS,
  INIMIGOS_AVANCADOS,
  INVOCADOS,
  PORTA,
  RODADAS,
  VETERANO,
} from '../configuracao.js';
import { criarInimigo } from '../entidades/inimigos.js';
import { MAPAS } from '../mapas.js';
import { centroDoBloco, listarBlocosLivres } from '../mapa.js';
import { limiteFoiLiberado } from './melhorias.js';

const FASE = {
  ANUNCIO: 'anuncio',
  COMBATE: 'combate',
  VITORIA: 'vitoria',
  PORTA: 'porta',
  TRAVESSIA: 'travessia',
};

export class Rodadas {
  constructor() {
    this.numero = 0;
    this.vencidas = 0;
    this.reforco = { vida: 0, dano: 0 }; // o que os inimigos ganham a mais (ver DESPERTAR)
    this.osCondenadosDespertaram = false;
    this.anuncio = '';
    this.detalheDoAnuncio = ''; // linha menor, abaixo do anúncio
  }

  iniciarProxima(jogo) {
    this.numero += 1;

    // Depois do último mapa, volta ao primeiro.
    const indiceDoMapa = Math.floor((this.numero - 1) / RODADAS.rodadasPorMapa) % MAPAS.length;
    jogo.usarMapa(MAPAS[indiceDoMapa]);
    this.blocosLivres = listarBlocosLivres();

    this.fase = FASE.ANUNCIO;
    this.tempoDaFase = RODADAS.tempoDeAnuncio;
    this.anuncio = `Rodada ${this.numero}`;
    this.detalheDoAnuncio = jogo.mapa.nome;

    const comuns = RODADAS.inimigosNaPrimeira + RODADAS.inimigosAMaisPorRodada * (this.numero - 1);
    this.avancados = this.sortearAvancados(); // tipos que ainda vão nascer
    this.aguardando = comuns + this.avancados.length;
    this.nascimentos = []; // marcas no chão que avisam onde alguém vai nascer
    this.tempoAteProximoGrupo = 0;
    this.reforcarInimigos(jogo);
  }

  /** Soma o reforço desta rodada. Na primeira vez, a cena avisa o jogador. */
  reforcarInimigos(jogo) {
    const tudoNoMaximo = limiteFoiLiberado(jogo.jogador);
    if (!tudoNoMaximo && this.numero <= DESPERTAR.ultimaRodadaSemReforco) return;

    const { vida, dano } = tudoNoMaximo ? DESPERTAR.reforcoForte : DESPERTAR.reforcoLeve;
    this.reforco.vida += vida;
    this.reforco.dano += dano;

    if (this.osCondenadosDespertaram) return;
    this.osCondenadosDespertaram = true;
    jogo.comecarDespertar();
  }

  /**
   * Decide se a rodada terá inimigos avançados. Devolve uma lista com 1 a 3
   * vezes o mesmo tipo, ou vazia. Um tipo por rodada evita combinações injustas.
   */
  sortearAvancados() {
    const liberados = Object.keys(INIMIGOS_AVANCADOS).filter(
      (tipo) => this.numero >= INIMIGOS_AVANCADOS[tipo].rodadaInicial,
    );
    if (liberados.length === 0 || Math.random() >= RODADAS.chanceDeAvancados) return [];

    const tipo = liberados[Math.floor(Math.random() * liberados.length)];
    const quantidade = 1 + Math.floor(Math.random() * RODADAS.maximoDeAvancados);
    return new Array(quantidade).fill(tipo);
  }

  atualizar(dt, jogo) {
    this.tempoDaFase -= dt;

    if (this.fase === FASE.ANUNCIO && this.tempoDaFase <= 0) {
      this.fase = FASE.COMBATE;
      this.anuncio = '';
      jogo.tocarSom('rodadaComeca');
    } else if (this.fase === FASE.COMBATE) {
      this.atualizarCombate(dt, jogo);
    } else if (this.fase === FASE.VITORIA && this.tempoDaFase <= 0) {
      this.iniciarProxima(jogo);
    } else if (this.fase === FASE.PORTA) {
      this.esperarNaPorta(jogo);
    } else if (this.fase === FASE.TRAVESSIA) {
      this.atravessar(dt, jogo);
    }
  }

  /* ==================== PORTA ==================== */

  ehUltimaDoMapa() {
    return this.numero % RODADAS.rodadasPorMapa === 0;
  }

  estaAtravessando() {
    return this.fase === FASE.TRAVESSIA;
  }

  /** De 0 (fechada) a 1 (aberta). O renderizador usa para animar as folhas. */
  obterAberturaDaPorta() {
    if (this.fase === FASE.TRAVESSIA) return 1;
    if (this.fase !== FASE.PORTA) return 0;
    return Math.min(1, 1 - this.tempoDaFase / PORTA.tempoAbrindo);
  }

  esperarNaPorta(jogo) {
    const { jogador } = jogo;
    const estaEmFrente = Math.abs(jogador.x - PORTA.x) < PORTA.largura / 2;
    const encostouNoMuro = jogador.y < PORTA.alcance;
    // A mensagem some para não cobrir o caminho; as setas no chão continuam.
    if (this.tempoDaFase < PORTA.tempoAbrindo - RODADAS.tempoDaMensagemDaPorta) this.anuncio = '';
    if (this.obterAberturaDaPorta() < 1 || !estaEmFrente || !encostouNoMuro) return;

    this.fase = FASE.TRAVESSIA;
    this.tempoDaFase = PORTA.tempoAtravessando;
    this.anuncio = '';
    jogo.tocarSom('atravessaPorta');
  }

  /** O jogador anda sozinho para dentro da porta enquanto a tela escurece. */
  atravessar(dt, jogo) {
    jogo.jogador.entrarNaPorta(dt);
    jogo.escurecimento = 1 - Math.max(0, this.tempoDaFase) / PORTA.tempoAtravessando;
    if (this.tempoDaFase > 0) return;

    this.iniciarProxima(jogo);
    jogo.jogador.irParaAEntrada();
  }

  /* ==================== COMBATE ==================== */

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
        // Cada grupo traz no máximo um avançado: o primeiro da lista.
        tipo: (i === 0 && this.avancados.pop()) || this.sortearTipo(),
        tempoRestante: RODADAS.tempoDeAvisoDoNascimento,
      });
    }
    this.aguardando -= quantidade;
    if (quantidade > 0) jogo.tocarSom('nascimento');
    this.tempoAteProximoGrupo = RODADAS.tempoEntreGrupos;
  }

  atualizarNascimentos(dt, jogo) {
    for (const nascimento of this.nascimentos) {
      nascimento.tempoRestante -= dt;
      if (nascimento.tempoRestante > 0) continue;

      jogo.inimigos.push(this.criarDoNascimento(nascimento));
    }
    this.nascimentos = this.nascimentos.filter(({ tempoRestante }) => tempoRestante > 0);
  }

  criarDoNascimento({ tipo, x, y, mestre }) {
    // Só os comuns viram veteranos.
    const podeSerVeterano = INIMIGOS[tipo] && this.numero >= VETERANO.rodadaInicial;
    const ehVeterano = podeSerVeterano && Math.random() < VETERANO.chance;
    const inimigo = criarInimigo(tipo, x, y, this.numero, ehVeterano, this.reforco);
    if (mestre) inimigo.mestre = mestre;
    return inimigo;
  }

  /** Quantos zumbis ainda cabem na arena, contando os que estão saindo da terra. */
  contarVagasDeErguidos({ dados }, jogo) {
    const erguidos = [...jogo.inimigos, ...this.nascimentos].filter(
      ({ tipo }) => tipo === dados.invocado,
    );
    return Math.max(0, dados.maximoDeErguidos - erguidos.length);
  }

  /** Usado pelo Coveiro. Devolve quantos zumbis começaram a sair da terra. */
  erguerZumbis(coveiro, jogo) {
    const { invocado, zumbisPorPazada, distanciaDoTumulo } = coveiro.dados;

    // Em volta do Coveiro, mas nunca em cima do jogador.
    const DISTANCIA_SEGURA = 40;
    const lugares = this.blocosLivres
      .map(({ coluna, linha }) => centroDoBloco(coluna, linha))
      .filter(
        ({ x, y }) =>
          Math.hypot(x - coveiro.x, y - coveiro.y) <= distanciaDoTumulo &&
          Math.hypot(x - jogo.jogador.x, y - jogo.jogador.y) >= DISTANCIA_SEGURA,
      );
    const vagas = this.contarVagasDeErguidos(coveiro, jogo);
    const quantidade = Math.min(zumbisPorPazada, vagas, lugares.length);

    for (let i = 0; i < quantidade; i++) {
      // splice tira o lugar da lista, então dois zumbis nunca saem do mesmo buraco.
      const [lugar] = lugares.splice(Math.floor(Math.random() * lugares.length), 1);
      this.nascimentos.push({
        ...lugar,
        tipo: invocado,
        mestre: coveiro,
        tempoRestante: INVOCADOS[invocado].tempoSaindoDaTerra,
      });
    }
    return quantidade;
  }

  /** O Coveiro morreu: os zumbis dele viram pó, e os que ainda saíam da terra não saem mais. */
  desfazerErguidos(coveiro, jogo) {
    this.nascimentos = this.nascimentos.filter(({ mestre }) => mestre !== coveiro);
    jogo.inimigos
      .filter(({ mestre }) => mestre === coveiro)
      .forEach((zumbi) => zumbi.virarPo(jogo));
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
    if (this.ehUltimaDoMapa()) {
      this.fase = FASE.PORTA;
      this.tempoDaFase = PORTA.tempoAbrindo;
      this.anuncio = 'Sala concluída';
      this.detalheDoAnuncio = 'Siga até a porta';
      jogo.tocarSom('portaAbre');
    } else {
      this.fase = FASE.VITORIA;
      this.tempoDaFase = RODADAS.tempoDeVitoria;
      this.anuncio = 'Rodada vencida';
    }
    jogo.tocarSom('rodadaVencida');
    this.vencidas += 1;

    // Nenhuma experiência é perdida, e setas no ar não matam depois da vitória.
    jogo.essencias.forEach((essencia) => {
      essencia.foiAtraida = true;
    });
    jogo.projeteis = jogo.projeteis.filter((projetil) => projetil.pertenceAoJogador);
    jogo.zonas = [];
    jogo.registrarRodadaVencida();
  }
}
