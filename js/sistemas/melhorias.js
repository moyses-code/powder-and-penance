/**
 * MELHORIAS: as opções oferecidas quando o jogador sobe de nível.
 *
 * Para criar uma nova, adicione um item na lista. Se ela mexer em algo que
 * ainda não existe, crie o atributo em entidades/jogador.js.
 */

const OPCOES_POR_NIVEL = 3;

const MELHORIAS = [
  {
    id: 'dano',
    nome: 'Pólvora negra',
    descricao: '+4 de dano por tiro',
    nivelMaximo: 6,
    aplicar: (jogador) => {
      jogador.dano += 4;
    },
  },
  {
    id: 'cadencia',
    nome: 'Mão ligeira',
    descricao: 'Atira 18% mais rápido',
    nivelMaximo: 6,
    aplicar: (jogador) => {
      jogador.tirosPorSegundo *= 1.18;
    },
  },
  {
    id: 'tiroExtra',
    nome: 'Cano duplo',
    descricao: '+1 tiro por disparo, em leque',
    nivelMaximo: 3,
    aplicar: (jogador) => {
      jogador.quantidadeDeTiros += 1;
    },
  },
  {
    id: 'perfuracao',
    nome: 'Bala de prata',
    descricao: 'O tiro atravessa +1 inimigo',
    nivelMaximo: 3,
    aplicar: (jogador) => {
      jogador.perfuracao += 1;
    },
  },
  {
    id: 'ricochete',
    nome: 'Chumbo maldito',
    descricao: 'O tiro quica +1 vez nas paredes',
    nivelMaximo: 3,
    aplicar: (jogador) => {
      jogador.ricochetes += 1;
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
  const disponiveis = MELHORIAS.filter(
    (melhoria) => jogador.obterNivelDaMelhoria(melhoria.id) < melhoria.nivelMaximo,
  );
  const sorteadas = [];

  while (sorteadas.length < OPCOES_POR_NIVEL && disponiveis.length > 0) {
    const indice = Math.floor(Math.random() * disponiveis.length);
    // splice retira o item da lista, então ele não pode sair repetido.
    sorteadas.push(...disponiveis.splice(indice, 1));
  }

  if (sorteadas.length < OPCOES_POR_NIVEL) sorteadas.push(CURA);
  return sorteadas;
}
