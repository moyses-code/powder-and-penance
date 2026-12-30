/**
 * MELHORIAS: as opções oferecidas quando o jogador sobe de nível.
 *
 * Para criar uma nova, adicione um item na lista. Se ela mexer em algo que
 * ainda não existe, crie o atributo em entidades/jogador.js.
 *
 * LIMITE: uma melhoria no nível máximo fica bloqueada. Quando todas as que o
 * jogador pode pegar estiverem no máximo, o limite acaba e elas voltam a subir.
 */

import { TIPO_DE_ATAQUE } from '../classes.js';

const OPCOES_POR_NIVEL = 3;
const { PROJETIL, GOLPE } = TIPO_DE_ATAQUE;

/** Nível do jogador em que as quatro últimas da lista começam a aparecer. */
const NIVEL_DAS_TARDIAS = 10;

/**
 * Campos opcionais:
 *  - exclusivaDe: limita a melhoria a um tipo de ataque
 *  - retiradaDe: classes que não podem pegá-la, pelo "id" (ver classes.js)
 *  - maximoPorClasse: nível máximo diferente em alguma classe. Vale sempre, mesmo
 *    depois que o limite acaba
 *  - apareceNoNivel: nível do jogador em que ela entra no sorteio. No começo, opções
 *    demais tirariam a vez das que dão força, e todas as classes ficariam mais fracas
 *  - nuncaPassaDoMaximo: também não sobe depois que o limite acaba. É para as que
 *    protegem: sem isto, o jogador deixaria de levar dano
 *  - aindaTemEfeito: devolve false quando subir mais não mudaria nada. Só importa
 *    depois que o limite acaba, para não oferecer uma escolha inútil.
 */
const MELHORIAS = [
  {
    id: 'dano',
    nome: 'Força profana',
    descricao: '+40% do dano inicial',
    nivelMaximo: 6,
    aplicar: (jogador) => {
      jogador.dano += jogador.classe.dano * 0.4;
    },
  },
  {
    id: 'cadencia',
    nome: 'Mão ligeira',
    descricao: 'Ataca 18% mais rápido',
    nivelMaximo: 6,
    aplicar: (jogador) => {
      jogador.ataquesPorSegundo *= 1.18;
    },
  },
  {
    id: 'projetilExtra',
    nome: 'Disparo múltiplo',
    descricao: '+1 projétil por ataque, em leque',
    nivelMaximo: 3,
    exclusivaDe: PROJETIL,
    maximoPorClasse: { mage: 1 }, // cada magia a mais também explode
    aplicar: (jogador) => {
      jogador.quantidadeDeProjeteis += 1;
    },
  },
  {
    id: 'perfuracao',
    nome: 'Ponta de prata',
    descricao: 'O projétil atravessa +1 inimigo',
    nivelMaximo: 3,
    exclusivaDe: PROJETIL,
    retiradaDe: ['classic', 'mage'], // é a marca da Archer; na Mage, explodiria em cada um
    aplicar: (jogador) => {
      jogador.perfuracao += 1;
    },
  },
  {
    id: 'ricochete',
    nome: 'Eco maldito',
    descricao: 'O projétil quica +1 vez nas paredes',
    nivelMaximo: 3,
    exclusivaDe: PROJETIL,
    retiradaDe: ['archer'],
    aplicar: (jogador) => {
      jogador.ricochetes += 1;
    },
  },
  {
    id: 'alcance',
    nome: 'Passo do carrasco',
    descricao: 'O golpe alcança 15% mais longe',
    nivelMaximo: 3,
    exclusivaDe: GOLPE,
    aplicar: (jogador) => {
      jogador.alcanceDoGolpe *= 1.15;
    },
  },
  {
    id: 'abertura',
    nome: 'Giro amplo',
    descricao: 'O golpe cobre um arco 25% maior',
    nivelMaximo: 3,
    exclusivaDe: GOLPE,
    aindaTemEfeito: (jogador) => jogador.aberturaDoGolpe < Math.PI * 2,
    aplicar: (jogador) => {
      // Uma volta completa (2 x PI) é o maior arco possível.
      jogador.aberturaDoGolpe = Math.min(Math.PI * 2, jogador.aberturaDoGolpe * 1.25);
    },
  },
  {
    id: 'empurrao',
    nome: 'Impacto brutal',
    descricao: 'O golpe empurra 40% mais forte',
    nivelMaximo: 3,
    exclusivaDe: GOLPE,
    retiradaDe: ['martialArtist'], // jogaria o inimigo para fora do alcance dela
    aplicar: (jogador) => {
      jogador.empurraoDoGolpe *= 1.4;
    },
  },
  {
    id: 'velocidade',
    nome: 'Botas de peregrino',
    descricao: 'Anda 8% mais rápido',
    nivelMaximo: 4,
    aplicar: (jogador) => {
      jogador.velocidade *= 1.08;
    },
  },
  {
    id: 'vida',
    nome: 'Coração de ferro',
    descricao: '+20 de vida máxima e cura 40',
    nivelMaximo: 5,
    aplicar: (jogador) => {
      jogador.vidaMaxima += 20;
      jogador.curar(40);
    },
  },
  {
    id: 'coleta',
    nome: 'Relicário',
    descricao: 'Atrai essências 40% mais longe',
    nivelMaximo: 3,
    aplicar: (jogador) => {
      jogador.alcanceDeColeta *= 1.4;
    },
  },
  {
    id: 'malha',
    apareceNoNivel: NIVEL_DAS_TARDIAS,
    nome: 'Malha benzida',
    descricao: 'Recebe 8% menos dano',
    nivelMaximo: 3,
    nuncaPassaDoMaximo: true,
    aplicar: (jogador) => {
      jogador.reducaoDeDano += 0.08;
    },
  },
  {
    id: 'prece',
    apareceNoNivel: NIVEL_DAS_TARDIAS,
    nome: 'Prece breve',
    descricao: 'O poder carrega 15% mais rápido',
    nivelMaximo: 3,
    nuncaPassaDoMaximo: true,
    aplicar: (jogador) => {
      jogador.carga.bonusDeCarga += 0.15;
    },
  },
  {
    id: 'furia',
    apareceNoNivel: NIVEL_DAS_TARDIAS,
    nome: 'Fúria dos condenados',
    descricao: 'Com 40% da vida ou menos, +15% do dano inicial',
    nivelMaximo: 3,
    aplicar: (jogador) => {
      jogador.danoExtraEmPerigo += jogador.classe.dano * 0.15;
    },
  },
  {
    id: 'ultimaVela',
    apareceNoNivel: NIVEL_DAS_TARDIAS,
    nome: 'Última vela',
    descricao: 'Uma vez por partida, volta da morte com 30% da vida',
    nivelMaximo: 1,
    nuncaPassaDoMaximo: true,
    aplicar: (jogador) => {
      jogador.temUltimaVela = true;
    },
  },
];

/** Completa as opções quando quase tudo já está no nível máximo. */
const CURA = {
  id: 'cura',
  nome: 'Água benta',
  descricao: 'Recupera 50 de vida',
  nivelMaximo: Infinity,
  aplicar: (jogador) => {
    jogador.curar(50);
  },
};

/* ==================== LIMITE ==================== */

/**
 * As que este jogador pode pegar. Ficam de fora as do outro tipo de ataque e as
 * retiradas da classe: se contassem no limite, ele nunca seria liberado.
 */
function listarDoJogador({ classe }) {
  return MELHORIAS.filter(({ exclusivaDe, retiradaDe }) => {
    const serveNoAtaque = !exclusivaDe || exclusivaDe === classe.ataque.tipo;
    return serveNoAtaque && !retiradaDe?.includes(classe.id);
  });
}

export function obterNivelMaximo(melhoria, { classe }) {
  return melhoria.maximoPorClasse?.[classe.id] ?? melhoria.nivelMaximo;
}

function estaNoMaximo(melhoria, jogador) {
  return jogador.obterNivelDaMelhoria(melhoria.id) >= obterNivelMaximo(melhoria, jogador);
}

/** Verdadeiro quando todas chegaram ao máximo. A partir daí, voltam a subir. */
export function limiteFoiLiberado(jogador) {
  return listarDoJogador(jogador).every((melhoria) => estaNoMaximo(melhoria, jogador));
}

/** As que estão no máximo, esperando as outras. */
export function listarBloqueadas(jogador) {
  if (limiteFoiLiberado(jogador)) return [];
  return listarDoJogador(jogador).filter((melhoria) => estaNoMaximo(melhoria, jogador));
}

/** Quantas ainda precisam chegar ao máximo para o limite acabar. */
export function contarForaDoMaximo(jogador) {
  return listarDoJogador(jogador).filter((melhoria) => !estaNoMaximo(melhoria, jogador)).length;
}

/* ==================== SORTEIO ==================== */

function listarDisponiveis(jogador) {
  if (!limiteFoiLiberado(jogador)) {
    return listarDoJogador(jogador).filter(
      (melhoria) =>
        !estaNoMaximo(melhoria, jogador) && jogador.nivel >= (melhoria.apareceNoNivel ?? 1),
    );
  }
  return listarDoJogador(jogador).filter((melhoria) => podePassarDoMaximo(melhoria, jogador));
}

/** Só importa depois que o limite acaba. */
function podePassarDoMaximo({ nuncaPassaDoMaximo, maximoPorClasse, aindaTemEfeito }, jogador) {
  if (nuncaPassaDoMaximo || maximoPorClasse?.[jogador.classe.id]) return false;
  return !aindaTemEfeito || aindaTemEfeito(jogador);
}

/** Sorteia opções diferentes entre as que ainda podem evoluir. */
export function sortearMelhorias(jogador) {
  const disponiveis = listarDisponiveis(jogador);
  const sorteadas = [];

  while (sorteadas.length < OPCOES_POR_NIVEL && disponiveis.length > 0) {
    const indice = Math.floor(Math.random() * disponiveis.length);
    // splice retira o item da lista, então ele não pode sair repetido.
    sorteadas.push(...disponiveis.splice(indice, 1));
  }

  if (sorteadas.length < OPCOES_POR_NIVEL) sorteadas.push(CURA);
  return sorteadas;
}
