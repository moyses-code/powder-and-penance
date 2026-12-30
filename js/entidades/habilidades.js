/**
 * HABILIDADES: o poder especial de cada classe, lançado com a barra cheia.
 *
 * Os números de cada uma ficam em classes.js, no bloco "habilidade".
 * O desenho fica em desenho/habilidades.js.
 *
 * Existem duas partes possíveis:
 *  - HABILIDADE EM USO: ocupa o jogador (laço, giro, passo relâmpago e preparo
 *    da chuva). Fica em jogador.habilidadeEmUso até terminar.
 *  - ZONA: age sozinha no chão enquanto o jogador segue livre (buraco negro e
 *    chuva de flechas). Fica em jogo.zonas, junto com brasas e ondas.
 */

import { ALTURA_ARENA, ARENA, LARGURA_ARENA } from '../configuracao.js';
import { MODO_DE_MIRA } from '../entrada.js';
import { limitar, moverComColisao, pontoEstaEmParede, temCaminhoLivre } from '../mapa.js';
import { DIRECAO_DO_LACO } from '../sistemas/preferencias.js';

/* ==================== PEÇAS COMUNS ==================== */

/** Base das habilidades que ocupam o jogador. As filhas trocam o que precisarem. */
class HabilidadeEmUso {
  constructor(dados) {
    this.dados = dados;
    this.ativo = true;
    this.impedeMovimento = false;
    this.impedeMira = false;
    this.protegeDeDano = false;
    this.multiplicadorDeVelocidade = 1;
    this.alcanceDoZoom = undefined; // se definido, a câmera se aproxima até este alcance
    this.ritmoDoMundo = 1; // menor que 1 = o resto do jogo em câmera lenta
  }
}

/** Fere avisando que a morte, se houver, foi causada pela habilidade. */
function ferirComHabilidade(inimigo, dano, angulo, jogo, empurrao) {
  jogo.danoVemDaHabilidade = true;
  inimigo.receberDano(dano, angulo, jogo, empurrao);
  jogo.danoVemDaHabilidade = false;
}

function podeSerAtingido(inimigo) {
  return inimigo.ativo && inimigo.podeSerFerido();
}

function calcularDistancia(origem, destino) {
  return Math.hypot(destino.x - origem.x, destino.y - origem.y);
}

function calcularAnguloAte(origem, destino) {
  return Math.atan2(destino.y - origem.y, destino.x - origem.x);
}

/** Ponto a uma certa distância de "origem", na direção do ângulo. */
function avancarPonto(origem, angulo, distancia) {
  return {
    x: origem.x + Math.cos(angulo) * distancia,
    y: origem.y + Math.sin(angulo) * distancia,
  };
}

/**
 * Onde cai uma habilidade de área: no mouse, no inimigo mais próximo (mira
 * automática) ou à frente do jogador (mira pelo teclado).
 */
function escolherPontoDeMira(jogo, alcance) {
  const DISTANCIA_NO_TECLADO = 90;
  const { jogador, entrada } = jogo;

  let alvo = avancarPonto(jogador, jogador.anguloDaMira, DISTANCIA_NO_TECLADO);
  if (jogador.modoDeMira === MODO_DE_MIRA.MOUSE) {
    alvo = entrada.mouse;
  } else if (jogador.modoDeMira === MODO_DE_MIRA.AUTOMATICA) {
    alvo = jogador.encontrarInimigoMaisProximo(jogo.inimigos) ?? alvo;
  }

  const distancia = Math.min(alcance, calcularDistancia(jogador, alvo));
  const ponto = avancarPonto(jogador, calcularAnguloAte(jogador, alvo), distancia);
  const borda = ARENA.tamanhoBloco;
  return {
    x: limitar(ponto.x, borda, LARGURA_ARENA - borda),
    y: limitar(ponto.y, borda, ALTURA_ARENA - borda),
  };
}

/* ==================== CLASSIC: LAÇO ==================== */

/**
 * A corda voa até a primeira parede ou pilar e puxa o jogador até lá. Quem
 * está no caminho cai no chão. Nada fere o jogador do lançamento à chegada.
 */
class Laco extends HabilidadeEmUso {
  constructor(dados, jogo) {
    super(dados);
    this.tipo = 'laco';
    this.impedeMovimento = true;
    this.impedeMira = true;
    this.protegeDeDano = true;

    const { jogador } = jogo;
    this.angulo = escolherDirecaoDoLaco(jogo);
    this.ponta = { x: jogador.x, y: jogador.y }; // onde está a ponta da corda
    this.estaPreso = false;
    this.inimigosAtingidos = new Set();
  }

  atualizar(dt, jogo) {
    if (this.estaPreso) this.puxar(dt, jogo);
    else this.voar(dt, jogo);
  }

  /** Avança de 1 em 1 pixel, para a ponta parar exatamente na parede. */
  voar(dt, jogo) {
    const avanco = this.dados.velocidadeDaCorda * dt;
    for (let percorrido = 0; percorrido < avanco; percorrido++) {
      this.ponta = avancarPonto(this.ponta, this.angulo, 1);
      if (!pontoEstaEmParede(this.ponta.x, this.ponta.y)) continue;

      this.estaPreso = true;
      jogo.soltarParticulas(this.ponta.x, this.ponta.y, '#aab39f', 8);
      jogo.tocarSom('lacoPrendeu', { x: this.ponta.x });
      return;
    }
  }

  puxar(dt, jogo) {
    const { jogador } = jogo;
    const inicio = { x: jogador.x, y: jogador.y };
    const avanco = this.dados.velocidadeDoPuxao * dt;
    const destino = avancarPonto(jogador, calcularAnguloAte(jogador, this.ponta), avanco);
    moverComColisao(jogador, destino.x - jogador.x, destino.y - jogador.y);
    this.derrubarQuemEstaNoCaminho(jogo);

    // Andou bem menos do que deveria: a parede segurou, então chegou.
    const chegou = calcularDistancia(jogador, this.ponta) <= jogador.raio + 1;
    const foiSegurado = calcularDistancia(inicio, jogador) < avanco * 0.3;
    if (chegou || foiSegurado) this.ativo = false;
  }

  derrubarQuemEstaNoCaminho(jogo) {
    const { jogador, inimigos } = jogo;
    for (const inimigo of inimigos) {
      if (!podeSerAtingido(inimigo) || this.inimigosAtingidos.has(inimigo)) continue;
      const larguraDoCaminho = jogador.raio + inimigo.raio + this.dados.folgaDoImpacto;
      if (calcularDistancia(jogador, inimigo) > larguraDoCaminho) continue;

      this.inimigosAtingidos.add(inimigo);
      inimigo.derrubar(this.dados.tempoDerrubado);
      const angulo = calcularAnguloAte(jogador, inimigo);
      const dano = jogador.calcularDano() * this.dados.multiplicadorDeDano;
      ferirComHabilidade(inimigo, dano, angulo, jogo);
    }
  }
}

/**
 * O Laço serve também para fugir, então nunca segue a mira automática, que
 * aponta para o inimigo mais próximo. A direção vem das configurações:
 *  - MIRA: para onde o jogador aponta. Se ele parou de apontar, vale a última
 *    vez; se ainda não apontou nesta partida, vale a direção em que anda.
 *  - MOVIMENTO: para onde ele anda ou, se estiver parado, andou por último.
 */
function escolherDirecaoDoLaco({ jogador, preferencias }) {
  const { ultimaMiraManual, anguloDoMovimento } = jogador;
  const segueMovimento = preferencias.direcaoDoLaco === DIRECAO_DO_LACO.MOVIMENTO;
  if (segueMovimento || !ultimaMiraManual) return anguloDoMovimento;

  const { angulo, ponto } = ultimaMiraManual;
  return ponto ? calcularAnguloAte(jogador, ponto) : angulo;
}

/* ==================== BERSERK: GIRO DO MACHADO ==================== */

/**
 * Gira com o machado aberto, ferindo em volta enquanto anda. Não protege.
 *
 * Fere quem estiver no alcance, sem importar para onde a lâmina aponta. Cada
 * inimigo tem a própria contagem: leva o primeiro golpe assim que entra no
 * alcance e os outros em intervalos iguais enquanto continuar nele.
 */
class GiroDoMachado extends HabilidadeEmUso {
  constructor(dados, jogo) {
    super(dados);
    this.tipo = 'giro';
    this.multiplicadorDeVelocidade = dados.multiplicadorDeVelocidade;
    this.tempoRestante = dados.duracao;
    this.tempoGirando = 0;
    this.proximoGolpeEm = new Map(); // inimigo -> tempoGirando em que pode ser ferido de novo
    this.angulo = jogo.jogador.anguloDaMira; // direção do machado; só visual
  }

  atualizar(dt, jogo) {
    this.tempoRestante -= dt;
    this.tempoGirando += dt;
    this.angulo += this.dados.voltasPorSegundo * Math.PI * 2 * dt;

    this.golpearEmVolta(jogo);
    if (this.tempoRestante <= 0) this.ativo = false;
  }

  golpearEmVolta(jogo) {
    const { jogador } = jogo;
    const dano = jogador.calcularDano() * this.dados.multiplicadorDeDano;

    for (const inimigo of jogo.inimigos) {
      const foiFeridoHaPouco = this.tempoGirando < (this.proximoGolpeEm.get(inimigo) ?? 0);
      if (foiFeridoHaPouco || !podeSerAtingido(inimigo)) continue;
      if (!jogador.alcancaComGolpe(inimigo)) continue;

      this.proximoGolpeEm.set(inimigo, this.tempoGirando + this.dados.tempoEntreGolpes);
      const angulo = calcularAnguloAte(jogador, inimigo);
      ferirComHabilidade(inimigo, dano, angulo, jogo, this.dados.empurrao);
    }
    jogador.derrubarSetas(jogo, (seta) => jogador.alcancaComGolpe(seta));
  }
}

/* ==================== MARTIAL ARTIST: PASSO RELÂMPAGO ==================== */

/**
 * O mundo fica em câmera lenta e, a cada salto, o jogador escolhe com a mira em
 * qual inimigo bater. Nada o fere enquanto dura. Termina ao lado do último
 * atingido, com um instante de proteção para poder reagir.
 */
class PassoRelampago extends HabilidadeEmUso {
  constructor(dados) {
    super(dados);
    this.tipo = 'passoRelampago';
    this.impedeMovimento = true;
    this.impedeMira = true;
    this.protegeDeDano = true;
    this.ritmoDoMundo = dados.ritmoDoMundo;
    this.alcanceDoZoom = dados.alcanceDoSalto;
    this.tempoEntreSaltos = dados.duracao / dados.maximoDeAlvos;
    this.tempoAteProximoSalto = this.tempoEntreSaltos;
    this.inimigosAtingidos = new Set();
    this.alvo = null; // quem receberá o próximo golpe; o renderizador o marca
  }

  /** Sem ninguém por perto a barra não é gasta. */
  static podeSerLancada(dados, jogo) {
    return listarAlvosDoSalto(jogo, dados.alcanceDoSalto, new Set()).length > 0;
  }

  atualizar(dt, jogo) {
    this.alvo = this.escolherAlvo(jogo);
    this.tempoAteProximoSalto -= dt;
    if (this.alvo && this.tempoAteProximoSalto > 0) return;

    if (this.alvo) this.saltarEm(this.alvo, jogo);
    this.tempoAteProximoSalto += this.tempoEntreSaltos;
    // Já olha o próximo: assim o poder acaba no próprio golpe final.
    this.alvo = this.escolherAlvo(jogo);
    if (!this.alvo) this.terminar(jogo);
  }

  /**
   * Quem o jogador está apontando:
   *  - mouse: o inimigo mais perto do cursor
   *  - setas: o inimigo mais alinhado com a direção, dando preferência aos perto
   *  - sem mira: o inimigo mais perto do personagem
   */
  escolherAlvo(jogo) {
    if (this.inimigosAtingidos.size >= this.dados.maximoDeAlvos) return null;

    const { jogador, entrada } = jogo;
    jogador.modoDeMira = entrada.obterModoDeMira();
    const calcularNota = {
      [MODO_DE_MIRA.MOUSE]: (inimigo) => calcularDistancia(entrada.mouse, inimigo),
      [MODO_DE_MIRA.TECLADO]: (inimigo) => {
        const PESO_DA_DIRECAO = 4;
        const direcao = entrada.obterDirecaoDoTeclado();
        const diferenca = calcularAnguloAte(jogador, inimigo) - Math.atan2(direcao.y, direcao.x);
        const desvio = Math.abs(Math.atan2(Math.sin(diferenca), Math.cos(diferenca)));
        return calcularDistancia(jogador, inimigo) * (1 + PESO_DA_DIRECAO * desvio);
      },
      [MODO_DE_MIRA.AUTOMATICA]: (inimigo) => calcularDistancia(jogador, inimigo),
    }[jogador.modoDeMira];

    // Vence a menor nota.
    const alvos = listarAlvosDoSalto(jogo, this.dados.alcanceDoSalto, this.inimigosAtingidos);
    return alvos.sort((a, b) => calcularNota(a) - calcularNota(b))[0] ?? null;
  }

  saltarEm(alvo, jogo) {
    const { jogador } = jogo;
    const partida = { x: jogador.x, y: jogador.y };
    const angulo = calcularAnguloAte(jogador, alvo);

    // Para encostado no alvo. Se já estava colado, não sai do lugar.
    const distancia = calcularDistancia(jogador, alvo) - alvo.raio - jogador.raio - 1;
    const chegada = avancarPonto(jogador, angulo, Math.max(0, distancia));
    jogador.x = chegada.x;
    jogador.y = chegada.y;
    moverComColisao(jogador, 0, 0); // só corrige se encostou em uma parede

    jogador.anguloDaMira = angulo;
    jogador.iniciarMovimentoDoGolpe();
    jogo.soltarRaio(partida, alvo);
    jogo.tocarSom('raio', { x: alvo.x });
    jogo.soltarParticulas(alvo.x, alvo.y, '#ffd95a', 8);

    this.inimigosAtingidos.add(alvo);
    const dano = jogador.calcularDano() * this.dados.multiplicadorDeDano;
    ferirComHabilidade(alvo, dano, angulo, jogo, this.dados.empurrao);
  }

  terminar({ jogador }) {
    this.ativo = false;
    jogador.tempoDeProtecao = this.dados.tempoDeProtecaoNoFim;
  }
}

/** Inimigos ao alcance, ainda não atingidos e que não estão atrás de parede. */
function listarAlvosDoSalto({ jogador, inimigos }, alcance, jaAtingidos) {
  const FOLGA_DA_PASSAGEM = 4; // ele precisa caber no caminho
  return inimigos.filter(
    (inimigo) =>
      podeSerAtingido(inimigo) &&
      !jaAtingidos.has(inimigo) &&
      calcularDistancia(jogador, inimigo) <= alcance &&
      temCaminhoLivre(jogador, inimigo, FOLGA_DA_PASSAGEM),
  );
}

/* ==================== MAGE: BURACO NEGRO ==================== */

/** Não fere: deixa os inimigos lentos e os puxa de leve para o centro. */
export class BuracoNegro {
  constructor({ x, y, dados }) {
    this.tipo = 'buracoNegro';
    this.x = x;
    this.y = y;
    this.raio = dados.raio;
    this.dados = dados;
    this.duracao = dados.duracao;
    this.tempoRestante = dados.duracao;
    this.ativo = true;
  }

  atualizar(dt, jogo) {
    this.tempoRestante -= dt;
    this.ativo = this.tempoRestante > 0;

    for (const inimigo of jogo.inimigos) {
      const distancia = calcularDistancia(inimigo, this);
      if (!podeSerAtingido(inimigo) || distancia > this.raio) continue;

      inimigo.deixarLento(this.dados.ritmoDosInimigos);
      // Perto do centro para de puxar: ninguém é engolido.
      if (distancia <= this.dados.distanciaSemPuxao) continue;
      const puxao = (this.dados.velocidadeDoPuxao * dt) / distancia;
      inimigo.deslocar((this.x - inimigo.x) * puxao, (this.y - inimigo.y) * puxao);
    }
  }
}

/* ==================== ARCHER: CHUVA DE FLECHAS ==================== */

/** Parado, mira o céu. O alvo acompanha a mira até a flecha sair. */
class PreparoDaChuva extends HabilidadeEmUso {
  constructor(dados, jogo) {
    super(dados);
    this.tipo = 'preparoDaChuva';
    this.impedeMovimento = true;
    this.tempoRestante = dados.tempoDePreparo;
    this.alvo = escolherPontoDeMira(jogo, dados.alcance);
  }

  atualizar(dt, jogo) {
    this.tempoRestante -= dt;
    this.alvo = escolherPontoDeMira(jogo, this.dados.alcance);
    if (this.tempoRestante > 0) return;

    this.ativo = false;
    const dano = jogo.jogador.calcularDano() * this.dados.multiplicadorDeDano;
    jogo.zonas.push(new ChuvaDeFlechas({ ...this.alvo, dados: this.dados, dano }));
  }
}

/** Rajadas que caem no mesmo círculo. Cada uma fere uma vez quem estiver nele. */
export class ChuvaDeFlechas {
  constructor({ x, y, dados, dano }) {
    this.tipo = 'chuvaDeFlechas';
    this.x = x;
    this.y = y;
    this.raio = dados.raio;
    this.dano = dano;
    this.tempo = 0; // desde o disparo
    this.ativo = true;

    this.rajadas = Array.from({ length: dados.rajadas }, (_, indice) => ({
      momento: dados.tempoDeQueda + indice * dados.tempoEntreRajadas,
      jaCaiu: false,
      flechas: this.sortearFlechas(dados.flechasPorRajada), // só visual
    }));
    const TEMPO_FINCADAS_NO_CHAO = 0.6;
    this.duracao = this.rajadas.at(-1).momento + TEMPO_FINCADAS_NO_CHAO;
  }

  sortearFlechas(quantidade) {
    return Array.from({ length: quantidade }, () => {
      const angulo = Math.random() * Math.PI * 2;
      // A raiz quadrada espalha por igual; sem ela, juntariam no centro.
      const distancia = Math.sqrt(Math.random()) * this.raio * 0.92;
      return { ...avancarPonto(this, angulo, distancia), atraso: Math.random() * 0.1 };
    });
  }

  atualizar(dt, jogo) {
    this.tempo += dt;
    this.ativo = this.tempo < this.duracao;

    for (const rajada of this.rajadas) {
      if (rajada.jaCaiu || this.tempo < rajada.momento) continue;
      rajada.jaCaiu = true;
      this.ferirNoCirculo(jogo);
    }
  }

  ferirNoCirculo(jogo) {
    jogo.tremorDeTela = 0.12;
    jogo.tocarSom('rajadaDeFlechas', { x: this.x });
    for (const inimigo of jogo.inimigos) {
      const foiAlcancado = calcularDistancia(this, inimigo) - inimigo.raio <= this.raio;
      if (!podeSerAtingido(inimigo) || !foiAlcancado) continue;
      // As flechas vêm de cima, então o escudo do Guardião não as bloqueia:
      // para isso, o ataque conta como vindo pelas costas. Sem empurrão.
      ferirComHabilidade(inimigo, this.dano, inimigo.angulo, jogo, 0);
    }
  }
}

/* ==================== LANÇAMENTO ==================== */

const HABILIDADES_QUE_OCUPAM_O_JOGADOR = {
  laco: Laco,
  giro: GiroDoMachado,
  passoRelampago: PassoRelampago,
  chuvaDeFlechas: PreparoDaChuva,
};

/**
 * Usa a habilidade da classe atual. Devolve false, sem gastar nada, quando ela
 * não teria efeito.
 */
export function lancarHabilidade(jogo) {
  const { jogador } = jogo;
  const dados = jogador.classe.habilidade;

  if (dados.tipo === 'buracoNegro') {
    jogo.zonas.push(new BuracoNegro({ ...escolherPontoDeMira(jogo, dados.alcance), dados }));
    return true;
  }

  const Habilidade = HABILIDADES_QUE_OCUPAM_O_JOGADOR[dados.tipo];
  if (Habilidade.podeSerLancada && !Habilidade.podeSerLancada(dados, jogo)) return false;
  jogador.habilidadeEmUso = new Habilidade(dados, jogo);
  return true;
}
