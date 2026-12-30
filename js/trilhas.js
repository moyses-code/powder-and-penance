/**
 * TRILHAS: os caminhos que uma classe pode seguir a partir do nível 5.
 *
 * Cada trilha troca a arma da classe e libera 3 melhorias só dela, que ficam em
 * sistemas/melhorias.js. A escolha vale até o fim da partida. Por enquanto só a
 * Classic tem trilhas; as outras classes seguem com as melhorias gerais.
 *
 * O que cada campo faz:
 *  - idDaArma: nome do desenho (desenho/personagens.js) e do som (som/efeitos.js)
 *  - multiplicadorDeCadencia: 3 = atira três vezes mais rápido que a classe
 *  - melhoriasRetiradas: saem do sorteio depois da escolha, porque deixariam a
 *    arma forte demais. O que o jogador já pegou continua valendo.
 *  - ataque: o que muda no ataque da classe (ver classes.js). O que não aparece
 *    aqui continua igual.
 *
 * O dano da arma muda pelo "multiplicadorDeDano" do ataque, e não pelo dano do
 * jogador, para o Laço continuar com a mesma força em todas as trilhas.
 */

/** Nível em que a escolha aparece, no lugar da melhoria daquele nível. */
export const NIVEL_DA_TRILHA = 5;

const TRILHAS = {
  classic: [
    {
      id: 'pistoleiro',
      nome: 'Pistoleiro',
      arma: 'Duas pistolas',
      descricao: 'Você mira uma. A outra atira sozinha no inimigo mais próximo.',
      idDaArma: 'classic', // o mesmo revólver, um em cada mão
      multiplicadorDeCadencia: 1,
      melhoriasRetiradas: ['projetilExtra'],
      ataque: {
        multiplicadorDeDano: 0.75,
        temSegundaPistola: true,
      },
    },
    {
      id: 'artilheiro',
      nome: 'Artilheiro',
      arma: 'Metralhadora de manivela',
      descricao: 'Muitos tiros fracos, sem parar. Anda mais devagar enquanto atira.',
      idDaArma: 'metralhadora',
      multiplicadorDeCadencia: 3,
      melhoriasRetiradas: ['projetilExtra'],
      ataque: {
        aparencia: 'balaPequena',
        multiplicadorDeDano: 0.52,
        velocidade: 290,
        duracao: 0.75,
        distanciaDaPonta: 16,
        desvioDoTiro: 0.07, // cada tiro sai até este ângulo para um lado ou para o outro
        ritmoAoAtirar: 0.75, // anda a 75% da velocidade
      },
    },
    {
      id: 'cacador',
      nome: 'Caçador de Feras',
      arma: 'Doze de cano duplo',
      descricao: 'Muito dano de perto e empurra os inimigos. Alcance curto.',
      idDaArma: 'doze',
      multiplicadorDeCadencia: 0.7,
      melhoriasRetiradas: ['projetilExtra'],
      ataque: {
        aparencia: 'chumbo',
        multiplicadorDeDano: 1.2, // de cada chumbo
        chumbosPorTiro: 5,
        aberturaEntreProjeteis: 0.12,
        velocidade: 320,
        duracao: 0.4,
        distanciaDaPonta: 15,
        empurrao: 170,
        esperaOAlcance: true, // na mira automática, não gasta tiro em quem está longe
      },
    },
  ],
};

/** Lista vazia para as classes que ainda não têm trilhas. */
export function listarTrilhas(classe) {
  return TRILHAS[classe.id] ?? [];
}
