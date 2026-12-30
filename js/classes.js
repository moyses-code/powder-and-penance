/**
 * CLASSES: os personagens que o jogador pode escolher.
 *
 * Aqui ficam só os dados (atributos, ataque básico e habilidade). O desenho de cada um
 * está em desenho/personagens.js, em uma função com o mesmo nome do "id".
 *
 * Existem dois tipos de ataque:
 *  - PROJETIL: lança algo que voa (bala, flecha ou magia)
 *  - GOLPE: atinge na hora todos que estão em um arco à frente
 *
 * A habilidade é lançada com a tecla do poder quando a barra enche. As regras de cada
 * uma estão em entidades/habilidades.js. O dano delas é sempre um múltiplo do
 * dano da classe, então as melhorias de dano também as fortalecem.
 *
 * Unidades: distâncias em pixels da arena, tempos em segundos,
 * velocidades em pixels por segundo e ângulos em radianos (3,14 = meia volta).
 */

export const TIPO_DE_ATAQUE = {
  PROJETIL: 'projetil',
  GOLPE: 'golpe',
};

export const CLASSES = [
  {
    id: 'classic',
    nome: 'Classic',
    arma: 'Revólver',
    descricao: 'Forasteiro equilibrado. Atira rápido e de longe.',
    vida: 100,
    velocidade: 78,
    dano: 10,
    ataquesPorSegundo: 2.3,
    ataque: {
      tipo: TIPO_DE_ATAQUE.PROJETIL,
      aparencia: 'bala',
      velocidade: 270,
      duracao: 0.95, // tempo até o projétil sumir
      raio: 2,
      perfuracao: 0, // inimigos que atravessa
      raioDaExplosao: 0,
      distanciaDaPonta: 11, // o projétil nasce na ponta da arma
    },
    habilidade: {
      tipo: 'laco',
      nome: 'Laço',
      mortesParaCarregar: 12,
      velocidadeDaCorda: 700,
      velocidadeDoPuxao: 290,
      folgaDoImpacto: 3, // distância extra para derrubar quem está ao lado
      tempoDerrubado: 1.2,
      multiplicadorDeDano: 0.5, // metade de um tiro
    },
  },
  {
    id: 'berserk',
    nome: 'Berserk',
    arma: 'Machado grande',
    descricao: 'Lento e resistente. Cada golpe acerta vários inimigos.',
    vida: 150,
    velocidade: 70,
    dano: 30,
    ataquesPorSegundo: 1.2,
    ataque: {
      tipo: TIPO_DE_ATAQUE.GOLPE,
      alcance: 45,
      abertura: 2.6,
      empurrao: 130,
      duracaoDoMovimento: 0.24, // só visual: o dano é imediato
    },
    habilidade: {
      tipo: 'giro',
      nome: 'Giro do Machado',
      mortesParaCarregar: 20,
      duracao: 2.5,
      multiplicadorDeVelocidade: 0.8, // anda um pouco mais devagar
      voltasPorSegundo: 5.6, // só visual: uma volta a cada golpe
      tempoEntreGolpes: 0.18, // contado à parte para cada inimigo
      multiplicadorDeDano: 0.4,
      empurrao: 30,
    },
  },
  {
    id: 'martialArtist',
    nome: 'Martial Artist',
    arma: 'Socos e chutes',
    descricao: 'O mais veloz. Golpes fracos, em sequência.',
    vida: 125,
    velocidade: 96,
    dano: 15,
    ataquesPorSegundo: 4,
    ataque: {
      tipo: TIPO_DE_ATAQUE.GOLPE,
      alcance: 34,
      abertura: 1.7,
      empurrao: 85,
      duracaoDoMovimento: 0.16,
    },
    habilidade: {
      tipo: 'passoRelampago',
      nome: 'Passo Relâmpago',
      mortesParaCarregar: 15,
      cargaPorMorteDaHabilidade: 0.3, // uma morte comum vale 1
      ritmoDoMundo: 0.15, // o resto do jogo a 15% da velocidade
      duracao: 2, // da câmera lenta, se ele atingir o máximo de alvos
      maximoDeAlvos: 8, // o tempo para escolher cada um é duracao / maximoDeAlvos
      alcanceDoSalto: 90, // distância máxima de um inimigo ao próximo
      multiplicadorDeDano: 3,
      empurrao: 40,
      tempoDeProtecaoNoFim: 0.2, // contado a partir do último golpe
    },
  },
  {
    id: 'mage',
    nome: 'Mage',
    arma: 'Varinha gigante',
    descricao: 'Frágil. Lança magia lenta que explode em área.',
    vida: 80,
    velocidade: 74,
    dano: 14,
    ataquesPorSegundo: 1.3,
    ataque: {
      tipo: TIPO_DE_ATAQUE.PROJETIL,
      aparencia: 'magia',
      velocidade: 175,
      duracao: 1.8,
      raio: 4,
      perfuracao: 0,
      raioDaExplosao: 28,
      distanciaDaPonta: 16,
    },
    habilidade: {
      tipo: 'buracoNegro',
      nome: 'Buraco Negro',
      mortesParaCarregar: 20,
      alcance: 170, // distância máxima do jogador
      raio: 62,
      duracao: 3,
      ritmoDosInimigos: 0.45, // agem a 45% da velocidade
      velocidadeDoPuxao: 26, // vence o passo dos inimigos comuns, que lentos andam de 13 a 16
      distanciaSemPuxao: 14, // tão perto do centro, não puxa mais
    },
  },
  {
    id: 'archer',
    nome: 'Archer',
    arma: 'Arco e flecha',
    descricao: 'O maior alcance. A flecha atravessa 1 inimigo.',
    vida: 90,
    velocidade: 84,
    dano: 15,
    ataquesPorSegundo: 1.7,
    ataque: {
      tipo: TIPO_DE_ATAQUE.PROJETIL,
      aparencia: 'flecha',
      velocidade: 350,
      duracao: 1.15,
      raio: 2,
      perfuracao: 1,
      raioDaExplosao: 0,
      distanciaDaPonta: 9,
    },
    habilidade: {
      tipo: 'chuvaDeFlechas',
      nome: 'Chuva de Flechas',
      mortesParaCarregar: 20,
      tempoDePreparo: 0.5, // parado, e pode ser ferido
      alcance: 200,
      raio: 48,
      rajadas: 2,
      tempoDeQueda: 0.4,
      tempoEntreRajadas: 0.6,
      flechasPorRajada: 18, // só visual
      multiplicadorDeDano: 2.2, // de cada rajada
    },
  },
];

/** Alcance do ataque básico em pixels, para comparar classes diferentes. */
export function calcularAlcance({ ataque }) {
  return ataque.tipo === TIPO_DE_ATAQUE.GOLPE ? ataque.alcance : ataque.velocidade * ataque.duracao;
}
