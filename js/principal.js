/**
 * PONTO DE ENTRADA
 *
 * Cria as peças do jogo, liga umas às outras e mantém o laço principal:
 * ler o tempo -> atualizar o jogo -> desenhar -> repetir.
 */

import { DURACAO_DO_PASSO } from './configuracao.js';
import { Entrada } from './entrada.js';
import { Interface } from './interface.js';
import { ESTADO, Jogo } from './jogo.js';
import { Renderizador } from './desenho/renderizador.js';
import { Sonoplastia } from './som/sonoplastia.js';
import { TelaInicial } from './desenho/telaInicial.js';

const canvas = document.getElementById('arena');

const entrada = new Entrada(canvas);
const jogo = new Jogo(entrada);
const renderizador = new Renderizador(canvas);
const telaInicial = new TelaInicial(document.getElementById('paisagem'));
const interfaceDoJogo = new Interface(jogo);

// O jogo avisa o que aconteceu, e a sonoplastia decide como isso soa.
const sonoplastia = new Sonoplastia();
jogo.aoSoar = (nome, dados) => sonoplastia.tocar(nome, dados);
sonoplastia.esperarPrimeiroToque();

/** Estados em que a paisagem do menu cobre a arena. */
const ESTADOS_COM_PAISAGEM = [ESTADO.MENU, ESTADO.CLASSES, ESTADO.ENCERRADO];

/** Se o navegador travar por um instante, não tentamos compensar mais que isto. */
const MAIOR_ATRASO_ACEITO = 0.1;

let instanteAnterior = performance.now();
let tempoAcumulado = 0;

/**
 * Laço principal com "passo fixo": monitores de 60 Hz e 144 Hz chamam esta
 * função em ritmos diferentes, mas o jogo avança sempre em passos iguais.
 * Assim ele tem a mesma velocidade em qualquer computador.
 */
function executarQuadro(instanteAtual) {
  const tempoDecorrido = (instanteAtual - instanteAnterior) / 1000;
  instanteAnterior = instanteAtual;
  tempoAcumulado += Math.min(tempoDecorrido, MAIOR_ATRASO_ACEITO);

  while (tempoAcumulado >= DURACAO_DO_PASSO) {
    jogo.atualizar(DURACAO_DO_PASSO);
    tempoAcumulado -= DURACAO_DO_PASSO;
  }

  // Só desenha o que está visível.
  const tempoTotal = instanteAtual / 1000;
  if (ESTADOS_COM_PAISAGEM.includes(jogo.estado)) {
    telaInicial.desenhar(tempoTotal);
  } else {
    renderizador.desenhar(jogo, tempoTotal);
  }
  interfaceDoJogo.atualizar();
  sonoplastia.atualizar(tempoDecorrido, jogo);
  requestAnimationFrame(executarQuadro);
}

requestAnimationFrame(executarQuadro);
