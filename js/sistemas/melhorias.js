/**
 * MELHORIAS: as opções oferecidas quando o jogador sobe de nível.
 *
 * Para criar uma nova, adicione um item na lista. Se ela mexer em algo que
 * ainda não existe, crie o atributo em entidades/jogador.js.
 */

import { TIPO_DE_ATAQUE } from '../classes.js';

const OPCOES_POR_NIVEL = 3;
const { PROJETIL, GOLPE } = TIPO_DE_ATAQUE;

/** "exclusivaDe" limita a melhoria a um tipo de ataque; sem ele, serve a todos. */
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

/** Sorteia opções diferentes entre as que ainda podem evoluir. */
export function sortearMelhorias(jogador) {
  const disponiveis = MELHORIAS.filter((melhoria) => {
    const serveParaAClasse =
      !melhoria.exclusivaDe || melhoria.exclusivaDe === jogador.classe.ataque.tipo;
    const podeEvoluir = jogador.obterNivelDaMelhoria(melhoria.id) < melhoria.nivelMaximo;
    return serveParaAClasse && podeEvoluir;
  });
  const sorteadas = [];

  while (sorteadas.length < OPCOES_POR_NIVEL && disponiveis.length > 0) {
    const indice = Math.floor(Math.random() * disponiveis.length);
    // splice retira o item da lista, então ele não pode sair repetido.
    sorteadas.push(...disponiveis.splice(indice, 1));
  }

  if (sorteadas.length < OPCOES_POR_NIVEL) sorteadas.push(CURA);
  return sorteadas;
}
