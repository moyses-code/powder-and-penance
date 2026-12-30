/**
 * CONFIGURAÇÃO DO JOGO
 *
 * Números de balanceamento de inimigos, rodadas e experiência, reunidos para
 * ajustar a dificuldade sem procurar valores espalhados pelo código.
 * Os números de cada classe do jogador ficam em classes.js.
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

/** O que vale para todas as classes. Vida, velocidade e ataque: classes.js. */
export const JOGADOR = {
  raio: 5,
  alcanceDeColeta: 34,
  tempoInvulneravel: 0.6, // depois de levar dano
  curaPorRodada: 20,
};

/** Melhoria que salva o jogador da morte, uma vez por partida. */
export const ULTIMA_VELA = {
  parteDaVida: 0.3, // volta com 30% da vida máxima
  tempoDeProtecao: 1.5, // sem levar dano, para sair do meio dos inimigos
};

/**
 * Bordas vermelhas que avisam que a vida está baixa.
 * Os três limites são partes da vida máxima (0.4 = 40%), então valem para
 * qualquer classe. Referência: na rodada 10, a investida do Lanceiro tira de
 * 19% (Berserk) a 36% (Mage) da vida, e o toque do Penitente, de 11% a 20%.
 */
export const ALERTA_DE_VIDA = {
  vidaDeAviso: 0.4, // as bordas aparecem, fracas, e crescem conforme a vida cai
  vidaCritica: 0.2, // daqui para baixo pulsam, e um segundo vermelho avança para o centro
  vidaQuaseNoFim: 0.1, // aqui o segundo vermelho chega à força máxima
  forcaNoAviso: 0.5, // de 0 (invisível) a 1 (força máxima)
  forcaEntrePulsos: 0.6, // até onde o vermelho recua em cada pulso
  pulsosPorSegundo: 1.2, // manter abaixo de 3: piscar rápido faz mal a pessoas fotossensíveis
};

/**
 * Quanto tempo os restos de um inimigo ficam no chão depois da queda. Quanto
 * mais inimigos vivos, menos tempo, para a tela não ficar confusa.
 */
export const RESTOS = {
  poucosInimigos: 5, // até aqui, usa o tempo maior
  muitosInimigos: 20, // daqui em diante, usa o menor; entre os dois, diminui aos poucos
  tempoComPoucos: 0.9,
  tempoComMuitos: 0.15,
};

/** Ângulo, em radianos, entre projéteis lançados ao mesmo tempo. */
export const ABERTURA_ENTRE_PROJETEIS = 0.16;

export const MIRA = {
  /** Sem mexer o mouse por este tempo, a mira automática reassume. */
  tempoAteVoltarAoAutomatico: 2,
};

/** Barra da habilidade. Quantas mortes cada classe precisa: classes.js. */
export const CARGA = {
  aumentoPorRodada: 0.1, // +10% do valor inicial a cada rodada
};

/** Zoom do Passo Relâmpago (ver camera.js). Rapidez maior = movimento mais curto. */
export const CAMERA = {
  margemDoAlcance: 18, // espaço entre o alcance do poder e a borda da tela
  rapidezAoAproximar: 9,
  rapidezAoAfastar: 6,
  rapidezAoSeguir: 11,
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

/**
 * Criados por outros inimigos: nunca entram no sorteio da rodada.
 * Não dão experiência, senão valeria a pena deixar o Coveiro vivo.
 */
export const INVOCADOS = {
  zumbi: {
    nome: 'Zumbi',
    raio: 5,
    vida: 12,
    velocidade: 36,
    dano: 10,
    experiencia: 0,
    tempoSaindoDaTerra: 1.1,
  },
};

/**
 * Todos têm mais vida e dano que os comuns.
 * Aparecem só em rodadas sorteadas (ver RODADAS.chanceDeAvancados). A rodada
 * traz um único tipo destes, de 1 a 3, junto com os inimigos comuns.
 */
export const INIMIGOS_AVANCADOS = {
  guardiao: {
    nome: 'Guardião Oco',
    dica: 'O escudo bloqueia tudo pela frente. Contorne ou espere a investida.',
    rodadaInicial: 6,
    raio: 6,
    vida: 60,
    velocidade: 30,
    dano: 22,
    experiencia: 4,
    aberturaDoEscudo: 2.4, // arco protegido, em radianos (cerca de 137°)
    giroPorSegundo: 1.3, // vira devagar, então dá para passar por trás
    distanciaDeAtaque: 80,
    tempoPreparando: 0.6,
    velocidadeDaInvestida: 175,
    tempoInvestindo: 0.4,
    tempoRecuperando: 1.5, // guarda aberta
  },
  sineiro: {
    nome: 'Carneiro do Sino',
    dica: 'Foge de você. O sino deixa os outros mais rápidos e resistentes. Mate-o primeiro.',
    rodadaInicial: 6,
    raio: 7,
    vida: 55,
    velocidade: 40, // andando com o rebanho
    velocidadeDaFuga: 52, // menor que a da classe mais lenta, para sempre dar para alcançar
    dano: 20,
    experiencia: 4,
    distanciaDeFuga: 80, // com o jogador mais perto que isto, ele corre
    distanciaSegura: 105, // só para de correr depois de abrir esta distância
    tempoEntreBadaladas: 3,
    tempoPreparando: 0.45, // parado, erguendo a cabeça para o sino bater
    alcanceDoSino: 95,
  },
  coveiro: {
    nome: 'Coveiro',
    dica: 'Bate a pá no chão e ergue zumbis sem parar. Se ele cair, os dele viram pó.',
    rodadaInicial: 11,
    raio: 5,
    vida: 70,
    velocidade: 30,
    dano: 20,
    experiencia: 5,
    distanciaMinima: 80,
    distanciaMaxima: 150,
    invocado: 'zumbi', // ver INVOCADOS
    tempoAtePrimeiraPazada: 1.3,
    tempoPreparando: 0.7, // pá erguida, parado
    tempoRecuperando: 0.5, // pá fincada no chão
    zumbisPorPazada: 2,
    distanciaDaPazada: 31, // onde a lâmina cai, à frente dele
    raioDaLamina: 6, // só fere quem estiver bem embaixo dela
    danoDaPazada: 0.25, // parte do dano dele
    tempoPorZumbi: 4, // quem ergue 2 espera 8 segundos até a próxima pazada
    maximoDeErguidos: 6, // somando os de todos os coveiros
    distanciaDoTumulo: 45, // os mortos surgem até esta distância dele
  },
  carrasco: {
    nome: 'Carrasco',
    dica: 'O golpe abre uma onda no chão. Depois a lâmina prende: ataque.',
    rodadaInicial: 11,
    raio: 7,
    vida: 140,
    velocidade: 26,
    dano: 30,
    experiencia: 6,
    distanciaDeAtaque: 65,
    tempoPreparando: 0.85,
    alcanceDaOnda: 95,
    velocidadeDaOnda: 130,
    tempoRecuperando: 1.9, // lâmina presa no chão
    multiplicadorDeDanoPreso: 2,
    resistenciaAoEmpurrao: 0.15, // sente só 15% do empurrão
  },
  vulto: {
    nome: 'Vulto',
    dica: 'Atravessa paredes. Só pode ser ferido quando fica sólido para atacar.',
    rodadaInicial: 16,
    raio: 5,
    vida: 48,
    velocidade: 46,
    dano: 24,
    experiencia: 5,
    distanciaDeAtaque: 60,
    tempoPreparando: 0.7,
    velocidadeDaInvestida: 190,
    tempoInvestindo: 0.35,
    tempoRecuperando: 1.1,
  },
  incensario: {
    nome: 'Incensário',
    dica: 'Deixa um rastro de fogo por onde anda. Não se deixe cercar.',
    rodadaInicial: 16,
    raio: 5,
    vida: 65,
    velocidade: 44,
    dano: 20,
    experiencia: 5,
    distanciaDoPasseio: 130, // anda por pontos até esta distância do jogador
    tempoEntreBrasas: 0.28,
    duracaoDaBrasa: 4.5,
    raioDaBrasa: 8,
    danoDaBrasa: 0.6, // parte do dano de contato
  },
};

/** Reforço que o Carneiro do Sino dá aos inimigos próximos. */
export const FERVOR = {
  duracao: 3.4, // um pouco mais que o tempo entre badaladas
  multiplicadorDeVelocidade: 1.35,
  multiplicadorDeDanoRecebido: 0.6,
};

/**
 * A porta para o próximo mapa. Fica no portal pintado no muro do alto.
 * O jogador atravessa ao encostar no muro, em frente a ela.
 */
export const PORTA = {
  x: LARGURA_ARENA / 2,
  base: 14, // altura do degrau, em pixels a partir do topo da arena
  largura: 44,
  altura: 32,
  alcance: 24, // o jogador entra quando fica acima desta linha
  tempoAbrindo: 0.8,
  tempoAtravessando: 0.7, // a tela escurece enquanto ele entra
};

/** Variação mais forte que qualquer inimigo pode receber ao nascer. */
export const VETERANO = {
  rodadaInicial: 5,
  chance: 0.15,
  multiplicadorDeVida: 2.2,
  multiplicadorDeVelocidade: 1.2,
  multiplicadorDeExperiencia: 3,
};

/**
 * Os condenados despertam: a cada rodada, os inimigos ganham um reforço que se
 * soma ao crescimento normal. É leve depois da rodada da cena e forte quando
 * todas as melhorias da classe chegam ao máximo.
 * "vida" e "dano" são partes do valor original do inimigo (2 = +200%).
 */
export const DESPERTAR = {
  ultimaRodadaSemReforco: 25, // a cena acontece na passagem para a seguinte
  reforcoLeve: { vida: 0.5, dano: 0.05 },
  reforcoForte: { vida: 2, dano: 0.2 },
  // Segundos com o jogador parado no centro da sala. Antes, ele anda até lá.
  duracaoNoCentro: 5.8,
};

export const RODADAS = {
  rodadasPorMapa: 5, // depois disso, a porta abre e leva ao próximo mapa
  inimigosNaPrimeira: 7,
  inimigosAMaisPorRodada: 3,
  inimigosPorGrupo: 4, // quantos nascem juntos
  tempoEntreGrupos: 3,
  maximoDeInimigosVivos: 40,
  distanciaMinimaDoJogador: 105,
  tempoDeAvisoDoNascimento: 1,
  chanceDeAvancados: 0.6, // de uma rodada trazer um tipo avançado
  maximoDeAvancados: 3,
  tempoDeAnuncio: 1.6,
  tempoDeVitoria: 2.4,
  tempoDaMensagemDaPorta: 3,
  // Crescimento por rodada (0.12 = +12% do valor original a cada rodada)
  aumentoDeVida: 0.12,
  aumentoDeDano: 0.06,
  // Aperto: depois desta rodada, vida e dano também se multiplicam a cada
  // rodada. Sem isso, as melhorias acumuladas passam os inimigos e o jogo
  // fica mais fácil conforme avança.
  rodadaDoAperto: 8,
  apertoDeVida: 1.08,
  apertoDeDano: 1.02,
};
