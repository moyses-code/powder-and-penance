/**
 * OBJETOS: pilares, estátuas, túmulos e fogareiros.
 *
 * São mais altos que um bloco, por isso não fazem parte do chão: o
 * renderizador os desenha junto com os personagens, e quem passa atrás
 * fica parcialmente coberto.
 */

import { ajustarBrilho, circulo, criarCanvas, finalizarArte, formar, pintar } from './pincel.js';

const LARGURA = 40;
const ALTURA = 60;

/** Cada função desenha com a base em y = 58 e o centro em x = 20. */
const DESENHOS = {
  P: desenharPilar,
  E: desenharEstatua,
  T: desenharTumulo,
  F: desenharFogareiro,
};

/** Devolve { P: canvas, E: canvas... } nas cores de pedra do mapa. */
export function criarObjetos(cores) {
  const tons = {
    claro: ajustarBrilho(cores.parede, 1.2),
    medio: cores.parede,
    escuro: ajustarBrilho(cores.parede, 0.68),
    fundo: ajustarBrilho(cores.parede, 0.42),
    planta: cores.planta,
  };

  return Object.fromEntries(
    Object.entries(DESENHOS).map(([letra, desenhar]) => {
      const canvas = criarCanvas(LARGURA, ALTURA);
      desenhar(canvas.getContext('2d'), tons);
      return [letra, finalizarArte(canvas)];
    }),
  );
}

function desenharPilar(contexto, tons) {
  pintar(contexto, tons.escuro, 4, 48, 32, 10); // base
  pintar(contexto, tons.medio, 6, 44, 28, 6);
  pintar(contexto, tons.medio, 9, 14, 22, 32); // coluna
  for (const x of [13, 19, 25]) pintar(contexto, tons.escuro, x, 14, 2, 30); // caneluras
  pintar(contexto, tons.claro, 10, 14, 2, 30);
  // Topo quebrado
  formar(contexto, tons.claro, [
    [5, 14],
    [5, 7],
    [11, 5],
    [15, 8],
    [21, 3],
    [27, 6],
    [35, 4],
    [35, 14],
  ]);
  pintar(contexto, tons.escuro, 5, 12, 30, 2);
  // Rachadura e musgo
  formar(contexto, tons.fundo, [
    [22, 16],
    [25, 22],
    [23, 27],
    [27, 34],
    [24, 28],
    [21, 22],
  ]);
  formar(contexto, tons.planta, [
    [4, 50],
    [10, 42],
    [13, 47],
    [18, 50],
    [14, 58],
    [4, 58],
  ]);
  formar(contexto, tons.planta, [
    [27, 5],
    [35, 4],
    [34, 18],
    [31, 12],
  ]);
}

/** Figura encapuzada, de cabeça baixa, apoiada em uma espada. */
function desenharEstatua(contexto, tons) {
  pintar(contexto, tons.escuro, 4, 48, 32, 10); // pedestal
  pintar(contexto, tons.claro, 6, 45, 28, 4);
  formar(contexto, tons.medio, [
    [13, 18],
    [20, 14],
    [27, 18],
    [32, 45],
    [8, 45],
  ]); // manto
  formar(contexto, tons.escuro, [
    [20, 20],
    [25, 45],
    [15, 45],
  ]);
  for (const x of [11, 28]) pintar(contexto, tons.escuro, x, 30, 1, 15); // dobras
  formar(contexto, tons.claro, [
    [12, 15],
    [16, 5],
    [20, 2],
    [24, 5],
    [28, 15],
    [20, 20],
  ]); // capuz
  formar(contexto, tons.fundo, [
    [16, 13],
    [20, 7],
    [24, 13],
    [20, 18],
  ]); // rosto na sombra
  formar(contexto, tons.claro, [
    [11, 21],
    [18, 26],
    [22, 26],
    [29, 21],
    [27, 29],
    [13, 29],
  ]); // braços
  pintar(contexto, tons.claro, 19, 24, 3, 22); // espada
  pintar(contexto, tons.claro, 15, 28, 11, 2);
  formar(contexto, tons.planta, [
    [4, 58],
    [4, 50],
    [9, 46],
    [12, 52],
    [17, 58],
  ]);
}

/** Sarcófago com uma cruz em relevo na tampa. */
function desenharTumulo(contexto, tons) {
  pintar(contexto, tons.escuro, 5, 40, 30, 18); // lateral
  pintar(contexto, tons.fundo, 9, 45, 6, 9);
  pintar(contexto, tons.fundo, 17, 45, 6, 9);
  pintar(contexto, tons.fundo, 25, 45, 6, 9);
  formar(contexto, tons.medio, [
    [3, 41],
    [3, 25],
    [8, 21],
    [32, 21],
    [37, 25],
    [37, 41],
  ]); // tampa
  formar(contexto, tons.claro, [
    [7, 38],
    [7, 27],
    [10, 24],
    [30, 24],
    [33, 27],
    [33, 38],
  ]);
  pintar(contexto, tons.escuro, 18, 25, 4, 13); // cruz
  pintar(contexto, tons.escuro, 13, 29, 14, 3);
  formar(contexto, tons.fundo, [
    [28, 21],
    [31, 27],
    [29, 32],
    [34, 41],
    [31, 33],
    [30, 28],
  ]); // rachadura
  formar(contexto, tons.planta, [
    [3, 41],
    [3, 32],
    [7, 36],
    [10, 44],
    [6, 52],
  ]);
}

/** Só a estrutura de ferro: a chama é animada pelo renderizador. */
function desenharFogareiro(contexto) {
  const ferro = '#4a4650';
  formar(contexto, ferro, [
    [10, 57],
    [15, 36],
    [18, 36],
    [14, 57],
  ]);
  formar(contexto, ferro, [
    [30, 57],
    [25, 36],
    [22, 36],
    [26, 57],
  ]);
  pintar(contexto, ferro, 18, 36, 4, 20);
  pintar(contexto, '#5c5762', 13, 48, 14, 2);
  formar(contexto, '#5c5762', [
    [6, 27],
    [34, 27],
    [29, 38],
    [11, 38],
  ]); // bacia
  for (const x of [7, 15, 23, 31]) pintar(contexto, '#76707c', x, 23, 2, 5); // pontas
  for (const x of [12, 18, 24]) circulo(contexto, '#e8743a', x + 1, 27, 3); // brasas
}
