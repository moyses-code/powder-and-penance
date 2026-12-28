/**
 * MELODIA: cria e varia as frases do solista.
 *
 * Uma frase é uma lista de notas: { grau, inicio, batidas, forca }.
 * "grau" é a posição na escala; "inicio" e "batidas" são contados em batidas.
 */

const GRAU_MAIS_GRAVE = -2;
const GRAU_MAIS_AGUDO = 9;

const sortear = (lista) => lista[Math.floor(Math.random() * lista.length)];

/** Duração de cada nota, em batidas. O sorteio repete as mais comuns. */
const DURACOES = [0.5, 0.5, 1, 1, 1, 1.5, 2];

/**
 * Anda quase sempre para a nota vizinha, como quem canta. Depois de um salto,
 * volta um pouco. Começa e termina em uma nota do acorde, para soar resolvida.
 */
export function comporFrase(acorde, batidasDaFrase) {
  const frase = [];
  let grau = acorde + sortear([0, 2, 4]);
  let salto = 0;
  let inicio = sortear([0, 0, 0.5, 1]); // nem sempre entra junto com o acorde

  while (inicio < batidasDaFrase - 1.5) {
    const batidas = sortear(DURACOES);
    frase.push({ grau, inicio, batidas, forca: 0.6 + Math.random() * 0.3 });
    inicio += batidas;

    const deuSalto = Math.abs(salto) > 1;
    salto = deuSalto ? -Math.sign(salto) : sortear([-1, -1, 1, 1, -1, 1, 2, -2, 4]);
    grau = manterNaRegiao(grau + salto);
  }

  const notaFinal = encontrarNotaDoAcorde(grau, acorde);
  frase.push({ grau: notaFinal, inicio, batidas: 2.5, forca: 0.7 });
  return frase;
}

/** Mesma ideia com alguma mudança: outra altura, notas a menos ou enfeite. */
export function variarFrase(frase, acorde) {
  const mudanca = sortear(['transpor', 'simplificar', 'enfeitar']);
  let notas = frase.map((nota) => ({ ...nota }));

  if (mudanca === 'transpor') {
    const distancia = sortear([-2, -1, 1, 2]);
    notas.forEach((nota) => {
      nota.grau = manterNaRegiao(nota.grau + distancia);
    });
  } else if (mudanca === 'simplificar') {
    notas = notas.filter((_, i) => i === 0 || i === notas.length - 1 || Math.random() < 0.6);
  } else {
    // Enfeite: uma nota vizinha, bem rápida, antes da nota mais longa.
    const longa = notas.reduce((maior, nota) => (nota.batidas > maior.batidas ? nota : maior));
    const DURACAO_DO_ENFEITE = 0.2;
    notas.push({ ...longa, grau: longa.grau + 1, batidas: DURACAO_DO_ENFEITE, forca: 0.5 });
    longa.inicio += DURACAO_DO_ENFEITE;
  }

  const ultima = notas.reduce((maior, nota) => (nota.inicio > maior.inicio ? nota : maior));
  ultima.grau = encontrarNotaDoAcorde(ultima.grau, acorde);
  return notas;
}

function manterNaRegiao(grau) {
  if (grau > GRAU_MAIS_AGUDO) return grau - 3;
  if (grau < GRAU_MAIS_GRAVE) return grau + 3;
  return grau;
}

/** A nota do acorde (1ª, 3ª ou 5ª) mais perto do grau pedido. */
function encontrarNotaDoAcorde(grau, acorde) {
  const NOTAS_DA_ESCALA = 7;
  const candidatas = [-1, 0, 1].flatMap((oitava) =>
    [0, 2, 4].map((passo) => acorde + passo + oitava * NOTAS_DA_ESCALA),
  );
  return candidatas.reduce((melhor, atual) =>
    Math.abs(atual - grau) < Math.abs(melhor - grau) ? atual : melhor,
  );
}
