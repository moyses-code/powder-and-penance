/**
 * INTERFACE: painel, telas e botões (tudo que é HTML, não canvas).
 */

import { INIMIGOS } from './configuracao.js';
import { SPRITES } from './desenho/sprites.js';
import { ESTADO } from './jogo.js';

const buscar = (id) => document.getElementById(id);

export class Interface {
  constructor(jogo) {
    this.jogo = jogo;
    this.estadoMostrado = null;

    this.telasPorEstado = {
      [ESTADO.MENU]: buscar('tela-menu'),
      [ESTADO.MELHORIA]: buscar('tela-melhoria'),
      [ESTADO.PAUSADO]: buscar('tela-pausa'),
      [ESTADO.FIM]: buscar('tela-fim'),
      [ESTADO.MANUAL]: buscar('tela-manual'),
      [ESTADO.ENCERRADO]: buscar('tela-encerrado'),
    };

    this.montarBestiario();
    this.registrarEventos();
  }

  registrarEventos() {
    const { jogo } = this;
    aoClicar('botao-iniciar', () => jogo.comecar());
    aoClicar('botao-manual', () => jogo.abrirManual());
    aoClicar('botao-sair', () => jogo.encerrar());
    aoClicar('botao-fechar-manual', () => jogo.fecharManual());
    aoClicar('botao-voltar-ao-menu', () => jogo.voltarAoMenu());

    aoClicar('botao-pausar', () => jogo.alternarPausa());
    aoClicar('botao-continuar', () => jogo.alternarPausa());
    aoClicar('botao-manual-na-pausa', () => jogo.abrirManual());
    aoClicar('botao-abandonar', () => jogo.voltarAoMenu());

    aoClicar('botao-reiniciar', () => jogo.comecar());
    aoClicar('botao-menu-no-fim', () => jogo.voltarAoMenu());

    aoClicar('aba-teclas', () => this.mostrarAba('teclas'));
    aoClicar('aba-inimigos', () => this.mostrarAba('inimigos'));

    window.addEventListener('keydown', (evento) => {
      if (evento.repeat) return;

      if (evento.code === 'KeyP' || evento.code === 'Escape') {
        if (jogo.estado === ESTADO.MANUAL) jogo.fecharManual();
        else jogo.alternarPausa();
      }
      // Funciona na fileira de números e no teclado numérico.
      const numero = evento.code.match(/^(?:Digit|Numpad)([1-3])$/)?.[1];
      if (numero) jogo.escolherMelhoria(Number(numero) - 1);
    });

    window.addEventListener('blur', () => {
      if (jogo.estado === ESTADO.JOGANDO) jogo.alternarPausa();
    });
  }

  /** Abas do manual: mostra uma parte e esconde a outra. */
  mostrarAba(nomeEscolhido) {
    for (const nome of ['teclas', 'inimigos']) {
      const foiEscolhida = nome === nomeEscolhido;
      buscar(`aba-${nome}`).setAttribute('aria-selected', foiEscolhida);
      buscar(`conteudo-${nome}`).hidden = !foiEscolhida;
    }
  }

  /** Chamado a cada quadro. */
  atualizar() {
    this.atualizarPainel();
    if (this.jogo.estado !== this.estadoMostrado) this.trocarTela();
  }

  atualizarPainel() {
    const { jogador, rodadas, recorde } = this.jogo;
    const experienciaNecessaria = jogador.obterExperienciaNecessaria();

    escrever('texto-vida', `${jogador.vida} de ${jogador.vidaMaxima}`);
    escrever('texto-nivel', jogador.nivel);
    escrever('texto-rodada', rodadas.numero);
    escrever('texto-inimigos', rodadas.contarRestantes(this.jogo));
    escrever('texto-recorde', recorde);
    escrever('texto-mira', jogador.modoDeMira);

    const estaJogando = this.jogo.estado === ESTADO.JOGANDO;
    escrever('anuncio', estaJogando ? rodadas.anuncio : '');
    escrever('nome-do-mapa', estaJogando && rodadas.anuncio ? this.jogo.mapa.nome : '');

    preencherBarra('barra-vida', jogador.vida / jogador.vidaMaxima);
    preencherBarra('barra-experiencia', jogador.experiencia / experienciaNecessaria);
  }

  trocarTela() {
    const { estado } = this.jogo;
    this.estadoMostrado = estado;

    for (const [estadoDaTela, tela] of Object.entries(this.telasPorEstado)) {
      tela.hidden = estadoDaTela !== estado;
    }
    const paisagemVisivel = estado === ESTADO.MENU || estado === ESTADO.ENCERRADO;
    buscar('paisagem').hidden = !paisagemVisivel;
    if (estado === ESTADO.MELHORIA) this.montarOpcoesDeMelhoria();
    if (estado === ESTADO.FIM) this.montarResumo();
  }

  montarOpcoesDeMelhoria() {
    const { jogador, opcoesDeMelhoria } = this.jogo;

    const cartas = opcoesDeMelhoria.map((melhoria, indice) => {
      const carta = document.createElement('button');
      carta.className = 'carta';

      const proximoNivel = jogador.obterNivelDaMelhoria(melhoria.id) + 1;
      const textoDoNivel = Number.isFinite(melhoria.nivelMaximo)
        ? `Nível ${proximoNivel} de ${melhoria.nivelMaximo}`
        : 'Uso imediato';

      carta.append(
        criarElemento('b', `${indice + 1}. ${melhoria.nome}`),
        criarElemento('span', melhoria.descricao),
        criarElemento('small', textoDoNivel),
      );
      carta.addEventListener('click', () => this.jogo.escolherMelhoria(indice));
      return carta;
    });

    buscar('opcoes-melhoria').replaceChildren(...cartas);
  }

  montarResumo() {
    const { rodadas, jogador, recorde, bateuRecorde } = this.jogo;
    const textoDoRecorde = bateuRecorde ? 'Novo recorde!' : `Seu recorde é ${recorde}.`;
    escrever(
      'resumo-partida',
      `Rodadas vencidas: ${rodadas.vencidas}. Nível alcançado: ${jogador.nivel}. ${textoDoRecorde}`,
    );
  }

  montarBestiario() {
    const itens = Object.entries(INIMIGOS).map(([tipo, dados]) => {
      const item = document.createElement('li');
      item.append(
        copiarSprite(SPRITES[tipo].normal[0]),
        criarElemento('b', dados.nome),
        criarElemento('span', dados.dica),
      );
      return item;
    });
    buscar('conteudo-inimigos').replaceChildren(...itens);
  }
}

/* ---------- Funções auxiliares ---------- */

function aoClicar(id, executar) {
  buscar(id).addEventListener('click', executar);
}

/** Só mexe na página quando o texto muda, o que é bem mais leve. */
function escrever(id, valor) {
  const elemento = buscar(id);
  const texto = String(valor);
  if (elemento.textContent !== texto) elemento.textContent = texto;
}

function preencherBarra(id, proporcao) {
  buscar(id).style.width = `${Math.min(1, proporcao) * 100}%`;
}

function criarElemento(etiqueta, texto) {
  const elemento = document.createElement(etiqueta);
  elemento.textContent = texto;
  return elemento;
}

/** Um canvas só pode estar em um lugar da página, por isso fazemos uma cópia. */
function copiarSprite(sprite) {
  const copia = document.createElement('canvas');
  copia.width = sprite.width;
  copia.height = sprite.height;
  copia.getContext('2d').drawImage(sprite, 0, 0);
  return copia;
}
