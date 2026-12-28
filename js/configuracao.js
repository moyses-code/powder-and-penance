/**
 * CONFIGURAÇÃO DO JOGO
 *
 * Todos os números de balanceamento ficam aqui, para ajustar a dificuldade
 * sem procurar valores espalhados pelo código.
 *
 * Unidades: distâncias em pixels da arena, tempos em segundos,
 * velocidades em pixels por segundo.
 */

export const ARENA = {
  tamanhoBloco: 16,
  colunas: 30,
  linhas: 17,
};

export const LARGURA_ARENA = ARENA.colunas * ARENA.tamanhoBloco; // 480
export const ALTURA_ARENA = ARENA.linhas * ARENA.tamanhoBloco; // 272

/** Muro decorativo acima da arena, com vitrais e portal. Não tem colisão própria. */
export const ALTURA_DA_FACHADA = 32;
export const ALTURA_VISIVEL = ALTURA_ARENA + ALTURA_DA_FACHADA; // 304

/** O jogo sempre avança em passos deste tamanho (60 por segundo). */
export const DURACAO_DO_PASSO = 1 / 60;

export const JOGADOR = {
  raio: 5,
  vidaMaxima: 100,
  velocidade: 78,
  alcanceDeColeta: 34,
  tempoInvulneravel: 0.6, // depois de levar dano
  curaPorRodada: 20,
};

export const PISTOLA = {
  dano: 10,
  tirosPorSegundo: 2.6,
  velocidadeDoTiro: 270,
  duracaoDoTiro: 0.95, // tempo até o tiro sumir
  raioDoTiro: 2,
  aberturaEntreTiros: 0.16, // ângulo, em radianos, entre tiros simultâneos
  distanciaDoCano: 9, // o tiro nasce na ponta da pistola
};

export const MIRA = {
  /** Sem mexer o mouse por este tempo, a mira automática reassume. */
  tempoAteVoltarAoAutomatico: 2,
};

export const EXPERIENCIA = {
  necessariaNoPrimeiroNivel: 5,
  acrescimoPorNivel: 4,
};

/**
 * Cada inimigo pede uma reação diferente do jogador.
 *  - rodadaInicial: rodada em que ele começa a aparecer
 *  - peso: chance relativa de ser sorteado (maior = mais comum)
 */
export const INIMIGOS = {
  penitente: {
    nome: 'Penitente',
    dica: 'Lento, mas cerca você em grupo.',
    rodadaInicial: 1,
    peso: 6,
    raio: 5,
    vida: 20,
    velocidade: 36,
    dano: 10,
    experiencia: 1,
  },
  lanceiro: {
    nome: 'Lanceiro',
    dica: 'Investe em linha reta. Na parede, fica atordoado.',
    rodadaInicial: 2,
    peso: 3,
    raio: 6,
    vida: 36,
    velocidade: 30,
    dano: 18,
    experiencia: 2,
    distanciaDeAtaque: 110,
    tempoPreparando: 0.65,
    velocidadeDaInvestida: 230,
    tempoInvestindo: 0.65,
    tempoRecuperando: 0.7,
    tempoAtordoado: 1.6,
    multiplicadorDeDanoAtordoado: 2,
  },
  besteiro: {
    nome: 'Besteiro',
    dica: 'Atira de longe. Use os pilares como proteção.',
    rodadaInicial: 3,
    peso: 3,
    raio: 5,
    vida: 18,
    velocidade: 32,
    dano: 12,
    experiencia: 2,
    distanciaMinima: 75, // mais perto que isso, ele recua
    distanciaMaxima: 150, // mais longe que isso, ele se aproxima
    tempoPreparando: 0.55,
    tempoEntreDisparos: 2.2,
    velocidadeDaSeta: 135,
  },
};

/** Variação mais forte que qualquer inimigo pode receber ao nascer. */
export const VETERANO = {
  rodadaInicial: 5,
  chance: 0.15,
  multiplicadorDeVida: 2.2,
  multiplicadorDeVelocidade: 1.2,
  multiplicadorDeExperiencia: 3,
};

export const RODADAS = {
  rodadasPorMapa: 3, // depois disso, a luta muda de lugar
  inimigosNaPrimeira: 7,
  inimigosAMaisPorRodada: 3,
  inimigosPorGrupo: 4, // quantos nascem juntos
  tempoEntreGrupos: 3,
  maximoDeInimigosVivos: 40,
  distanciaMinimaDoJogador: 105,
  tempoDeAvisoDoNascimento: 1,
  tempoDeAnuncio: 1.6,
  tempoDeVitoria: 2.4,
  // Crescimento por rodada (0.12 = +12% do valor original a cada rodada)
  aumentoDeVida: 0.12,
  aumentoDeDano: 0.06,
};
