/**
 * ARMAS DOS INIMIGOS COMUNS: a lança e a besta.
 *
 * Ficam separadas do corpo porque giram para qualquer lado, seguindo a mira.
 * Todas apontam para a direita, e "cabo" é o ponto da mão, em torno do qual a
 * arma gira. A mão vai desenhada junto, para nunca se soltar do cabo.
 *
 * O facão do Penitente não está aqui: ele não mira, então faz parte do corpo.
 */

/** Uma arma pode ter vários quadros. Cada quadro é uma lista de opções de desenho. */
export const ARMAS_DOS_COMUNS = {
  lanceiro: {
    largura: 74,
    altura: 20,
    cabo: { x: 24, y: 10 },
    quadros: [{}],
    desenhar: desenharLanca,
  },
  besteiro: {
    largura: 38,
    altura: 36,
    cabo: { x: 9, y: 18 },
    /** Do disparo até estar pronta de novo. "tensao" é o quanto a corda está puxada. */
    quadros: [
      { tensao: 1, temSeta: true },
      { tensao: 0, temSeta: false },
      { tensao: 0.35, temSeta: false },
      { tensao: 0.7, temSeta: false },
      { tensao: 1, temSeta: false },
    ],
    desenhar: desenharBesta,
  },
};

/** Nomes dos quadros da besta, na mesma ordem da lista acima. */
export const QUADRO_DA_BESTA = {
  PRONTA: 0,
  SOLTA: 1,
  PUXANDO: 2,
  QUASE_PUXADA: 3,
  SEM_SETA: 4,
};

/** Haste comprida, com flâmula vermelha rasgada e ponta em folha. */
function desenharLanca(escultor) {
  escultor.haste('madeira', [2, 10], [58, 10], 3);
  escultor.haste('aco', [1, 10], [5, 10], 4); // contrapeso
  for (const x of [17, 20, 28, 31]) escultor.haste('couro', [x, 8], [x + 1, 12], 2, 0.5);
  escultor.peca('panoVermelho', [
    [47, 11],
    [54, 11],
    [51, 19],
    [48, 15],
    [44, 18],
  ]);
  escultor.peca('ouro', [
    [54, 7],
    [57, 7],
    [57, 13],
    [54, 13],
  ]);
  escultor.peca(
    'aco',
    [
      [57, 9],
      [61, 5],
      [73, 10],
      [61, 15],
      [57, 11],
    ],
    0.6,
  );
  escultor.linha('#eef6f7', [60, 10], [70, 10]); // nervura da lâmina
  escultor.linha('#7d2329', [63, 12], [66, 11]); // sangue seco
  escultor.disco('aco', 24, 10.5, 3.6, 0.4); // manopla
}

function desenharBesta(escultor, { tensao, temSeta }) {
  // Quanto mais puxada a corda, mais o arco se curva para trás.
  const pontaDoArco = 24 - tensao * 5;
  const meioDaCorda = 23 - tensao * 10;

  escultor.haste('aco', [29, 18], [34, 18], 5, -0.6); // estribo, onde o pé prende
  escultor.peca('madeira', [
    [1, 16],
    [8, 16],
    [30, 16.5],
    [30, 19.5],
    [12, 20],
    [6, 23],
    [1, 22],
  ]);
  for (const lado of [-1, 1]) {
    const dobra = [28, 18 + lado * 8];
    escultor.haste('aco', [29, 18 + lado * 1], dobra, 3.4, 0.3);
    escultor.haste('aco', dobra, [pontaDoArco, 18 + lado * 15], 2.6, 0.5);
    escultor.linha('#e8e0c4', [pontaDoArco, 18 + lado * 15], [meioDaCorda, 18]);
  }
  escultor.haste('couro', [27, 15], [27, 21], 3.4, 0.4); // amarração do arco
  escultor.haste('ouro', [13, 16], [13, 19], 2);

  if (temSeta) {
    escultor.linha('#ffb45e', [14, 17], [34, 17]);
    escultor.linha('#ffe3a1', [31, 17], [36, 17]);
    escultor.peca('osso', [
      [12, 15],
      [17, 15],
      [15, 18],
      [12, 18],
    ]);
  }
  escultor.disco('couro', 9, 19, 3, 0.6); // luva
}
