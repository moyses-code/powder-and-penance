/**
 * INIMIGOS AVANÇADOS: aparecem em rodadas sorteadas, da 6 em diante.
 *
 *  - rodada 6:  Guardião Oco e Carneiro do Sino
 *  - rodada 11: Coveiro e Carrasco
 *  - rodada 16: Vulto e Incensário
 *
 * Os números de cada um estão em INIMIGOS_AVANCADOS, em configuracao.js.
 */

import { ALTURA_ARENA, ARENA, FERVOR, LARGURA_ARENA } from '../configuracao.js';
import {
  centroDoBloco,
  limitar,
  listarBlocosLivres,
  moverComColisao,
  temCaminhoLivre,
} from '../mapa.js';
import { CampoDeNavegacao } from '../navegacao.js';
import { ACAO, FORCA_DO_EMPURRAO, Inimigo } from './inimigoBase.js';
import { Brasa, OndaDeChoque } from './zonas.js';

/** Tempo, em segundos, que o anel da badalada leva para se abrir. */
export const DURACAO_DO_SOM = 0.7;

/** Parte da vida em que a armadura do Guardião racha mais. É só visual. */
const VIDA_AO_RACHAR = [0.66, 0.33];

/** Quanto o Carrasco anda entre uma pisada e outra: meio ciclo da animação. */
const DISTANCIA_POR_PISADA = 13;

/** Diferença entre dois ângulos, sempre de -180° a 180° (em radianos). */
function calcularDiferenca(angulo, referencia) {
  const diferenca = angulo - referencia;
  return Math.atan2(Math.sin(diferenca), Math.cos(diferenca));
}

function calcularAnguloAte(origem, destino) {
  return Math.atan2(destino.y - origem.y, destino.x - origem.x);
}

/* ==================== RODADA 6 ==================== */

/**
 * O escudo anula ataques pela frente. Ele vira devagar, então dá para passar
 * por trás; e, depois da investida, fica um tempo com a guarda aberta.
 */
class GuardiaoOco extends Inimigo {
  constructor(...argumentos) {
    super(...argumentos);
    this.vidaInicial = this.vida;
    this.rachaduras = 0; // só visual: de 0 a 2, por onde a luz escapa
  }

  agir(dt, jogo) {
    const { jogador, navegacao } = jogo;

    switch (this.acao) {
      case ACAO.PERSEGUIR: {
        this.virarPara(calcularAnguloAte(this, jogador), dt);
        const podeAtacar =
          this.distanciaAte(jogador) < this.dados.distanciaDeAtaque &&
          temCaminhoLivre(this, jogador, this.raio);
        if (podeAtacar && this.estaDeFrentePara(jogador)) {
          this.mudarAcao(ACAO.PREPARAR, this.dados.tempoPreparando);
          jogo.tocarSom('avisoDeInvestida', { x: this.x });
        } else {
          // Anda sem usar perseguir(), que viraria o escudo na hora.
          const direcao = navegacao.obterDirecao(this, jogador, dt);
          this.andar(direcao, this.obterVelocidade(), dt);
        }
        break;
      }
      case ACAO.PREPARAR:
        if (this.tempoDaAcao > 0) break;
        this.mudarAcao(ACAO.INVESTIR, this.dados.tempoInvestindo);
        jogo.tocarSom('investida', { x: this.x });
        break;
      case ACAO.INVESTIR: {
        const direcao = { x: Math.cos(this.angulo), y: Math.sin(this.angulo) };
        this.andar(direcao, this.dados.velocidadeDaInvestida, dt);
        if (this.tempoDaAcao === 0) this.mudarAcao(ACAO.RECUPERAR, this.dados.tempoRecuperando);
        break;
      }
      default:
        if (this.tempoDaAcao === 0) this.mudarAcao(ACAO.PERSEGUIR);
    }
  }

  virarPara(anguloDesejado, dt) {
    const maximo = this.dados.giroPorSegundo * dt;
    this.angulo += limitar(calcularDiferenca(anguloDesejado, this.angulo), -maximo, maximo);
  }

  estaDeFrentePara(jogador) {
    return Math.abs(calcularDiferenca(calcularAnguloAte(this, jogador), this.angulo)) < 0.35;
  }

  estaComGuardaAberta() {
    return this.acao === ACAO.RECUPERAR || this.estaDerrubado();
  }

  receberDano(quantidade, anguloDoAtaque, jogo, forcaDoEmpurrao = FORCA_DO_EMPURRAO) {
    // O ataque viaja em uma direção; o lado de onde ele veio é o oposto.
    const origemDoAtaque = anguloDoAtaque + Math.PI;
    const veioDaFrente =
      Math.abs(calcularDiferenca(origemDoAtaque, this.angulo)) < this.dados.aberturaDoEscudo / 2;

    if (veioDaFrente && !this.estaComGuardaAberta()) {
      const x = this.x + Math.cos(this.angulo) * 9;
      const y = this.y + Math.sin(this.angulo) * 9;
      jogo.soltarParticulas(x, y, '#e6edf0', 3);
      jogo.tocarSom('escudo', { x });
      return;
    }
    super.receberDano(quantidade, anguloDoAtaque, jogo, forcaDoEmpurrao);
    const parteDaVida = this.vida / this.vidaInicial;
    this.rachaduras = VIDA_AO_RACHAR.filter((limite) => parteDaVida <= limite).length;
  }
}

/**
 * Não ataca: foge do jogador e fica perto dos outros inimigos. Cada badalada
 * reforça quem estiver em volta (ver FERVOR). Para badalar ele precisa parar um
 * instante, e é a melhor hora para alcançá-lo.
 */
class CarneiroDoSino extends Inimigo {
  constructor(...argumentos) {
    super(...argumentos);
    this.tempoAteBadalada = this.dados.tempoEntreBadaladas / 2;
    this.tempoDoSom = 0; // só visual: anel que se abre a cada badalada
    this.estaFugindo = false;
    this.campo = new CampoDeNavegacao(); // próprio: ele não vai até o jogador
    this.refugio = null; // para onde está fugindo
    this.tempoAteTrocarRefugio = 0;
  }

  agir(dt, jogo) {
    this.tempoDoSom = Math.max(0, this.tempoDoSom - dt);
    this.tempoAteBadalada -= dt;

    if (this.acao === ACAO.PREPARAR) {
      if (this.tempoDaAcao === 0) this.badalar(jogo);
      return;
    }
    if (this.tempoAteBadalada <= 0) {
      this.mudarAcao(ACAO.PREPARAR, this.dados.tempoPreparando);
      return;
    }
    this.decidirSeFoge(jogo);
    if (this.estaFugindo) this.fugir(dt, jogo);
    else this.acompanharRebanho(dt, jogo);
  }

  badalar(jogo) {
    this.mudarAcao(ACAO.PERSEGUIR);
    this.tempoAteBadalada = this.dados.tempoEntreBadaladas - this.dados.tempoPreparando;
    this.tempoDoSom = DURACAO_DO_SOM;
    jogo.tocarSom('sino', { x: this.x });
    for (const inimigo of this.listarRebanho(jogo)) {
      const estaAoAlcance = this.distanciaAte(inimigo) <= this.dados.alcanceDoSino;
      if (estaAoAlcance) inimigo.tempoDeFervor = FERVOR.duracao;
    }
  }

  /** Um Carneiro não reforça a si mesmo nem a outro Carneiro. */
  listarRebanho({ inimigos }) {
    return inimigos.filter(({ tipo }) => tipo !== this.tipo);
  }

  /**
   * São duas distâncias, e não uma, para ele não ficar alternando entre correr e
   * parar quando o jogador está bem no limite.
   */
  decidirSeFoge({ jogador }) {
    const { distanciaDeFuga, distanciaSegura } = this.dados;
    const distancia = this.distanciaAte(jogador);
    if (distancia < distanciaDeFuga) this.estaFugindo = true;
    if (distancia > distanciaSegura) this.estaFugindo = false;
  }

  /* ---------- Fuga ---------- */

  fugir(dt, jogo) {
    this.tempoAteTrocarRefugio -= dt;
    const chegou = this.refugio && this.distanciaAte(this.refugio) < 4;
    if (!this.refugio || chegou || this.tempoAteTrocarRefugio <= 0) this.escolherRefugio(jogo);

    if (this.distanciaAte(this.refugio) < 4) {
      // Encurralado: não há lugar melhor que este.
      this.angulo = calcularAnguloAte(this, jogo.jogador);
      return;
    }
    const direcao = this.campo.obterDirecao(this, this.refugio, dt);
    this.andar(direcao, this.dados.velocidadeDaFuga, dt);
    this.angulo = Math.atan2(direcao.y, direcao.x);
  }

  /**
   * Procura o lugar mais longe do jogador entre os que o Carneiro alcança
   * primeiro. Sem essa condição, ele tentaria passar por cima do jogador para
   * chegar ao outro lado da arena.
   */
  escolherRefugio(jogo) {
    const TEMPO_ATE_REPENSAR = 0.6;
    const PESO_DO_CAMINHO = 0.4; // quanto evita os lugares distantes dele
    const doJogador = jogo.navegacao.distancias; // em blocos, contornando as paredes
    this.campo.atualizar(this);
    const doCarneiro = this.campo.distancias;

    let melhor = null;
    let maiorNota = -Infinity;
    for (const { coluna, linha } of listarBlocosLivres()) {
      const caminhoDoJogador = doJogador[linha][coluna];
      const caminhoDoCarneiro = doCarneiro[linha][coluna];
      if (caminhoDoCarneiro >= caminhoDoJogador) continue;
      const nota = caminhoDoJogador - caminhoDoCarneiro * PESO_DO_CAMINHO;
      if (nota > maiorNota) {
        maiorNota = nota;
        melhor = { coluna, linha };
      }
    }

    this.refugio = melhor ? centroDoBloco(melhor.coluna, melhor.linha) : { x: this.x, y: this.y };
    this.campo.atualizar(this.refugio);
    this.rota = null;
    this.tempoAteTrocarRefugio = TEMPO_ATE_REPENSAR;
  }

  /* ---------- Rebanho ---------- */

  /** Longe do perigo, anda até o sino alcançar pelo menos metade do rebanho. */
  acompanharRebanho(dt, jogo) {
    this.refugio = null;
    const rebanho = this.listarRebanho(jogo);
    const foraDoAlcance = rebanho.filter(
      (inimigo) => this.distanciaAte(inimigo) > this.dados.alcanceDoSino,
    );
    if (foraDoAlcance.length <= rebanho.length / 2) {
      this.angulo = calcularAnguloAte(this, jogo.jogador);
      return;
    }
    const maisProximo = this.acharMaisProximo(foraDoAlcance);
    this.campo.atualizar(maisProximo);
    const direcao = this.campo.obterDirecao(this, maisProximo, dt);
    this.andar(direcao, this.obterVelocidade(), dt);
    this.angulo = Math.atan2(direcao.y, direcao.x);
  }

  acharMaisProximo(inimigos) {
    return inimigos.reduce(
      (melhor, inimigo) =>
        !melhor || this.distanciaAte(inimigo) < this.distanciaAte(melhor) ? inimigo : melhor,
      null,
    );
  }
}

/* ==================== RODADA 11 ==================== */

/** Base de quem prefere ficar longe, como o Coveiro. */
class InimigoDistante extends Inimigo {
  manterDistancia(dt, jogo) {
    const { jogador } = jogo;
    const { distanciaMinima, distanciaMaxima } = this.dados;
    const distancia = this.distanciaAte(jogador);
    const enxergaJogador = temCaminhoLivre(this, jogador, this.raio);
    if (!enxergaJogador || distancia > distanciaMaxima) {
      this.perseguir(dt, jogo);
      return;
    }
    this.angulo = calcularAnguloAte(this, jogador);
    if (distancia < distanciaMinima) {
      const paraLonge = { x: -Math.cos(this.angulo), y: -Math.sin(this.angulo) };
      this.andar(paraLonge, this.obterVelocidade(), dt);
    }
  }
}

/**
 * Bate a pá no chão e zumbis saem da terra em volta dele. Faz isso sem parar,
 * em qualquer distância do jogador e sem depender de abates.
 * O limite de erguidos existe para a rodada sempre poder terminar.
 * Quando morre, leva junto os zumbis que ele mesmo ergueu.
 */
class Coveiro extends InimigoDistante {
  constructor(...argumentos) {
    super(...argumentos);
    this.tempoAtePazada = this.dados.tempoAtePrimeiraPazada;
  }

  agir(dt, jogo) {
    this.tempoAtePazada -= dt;

    switch (this.acao) {
      case ACAO.PERSEGUIR:
        this.manterDistancia(dt, jogo);
        // Com o limite cheio ele só anda, e volta a bater assim que um zumbi cair.
        if (this.tempoAtePazada <= 0 && jogo.rodadas.contarVagasDeErguidos(this, jogo) > 0) {
          this.mudarAcao(ACAO.PREPARAR, this.dados.tempoPreparando);
          jogo.tocarSom('erguerPa', { x: this.x });
        }
        break;
      case ACAO.PREPARAR:
        if (this.tempoDaAcao === 0) this.baterAPa(jogo);
        break;
      default:
        if (this.tempoDaAcao === 0) this.mudarAcao(ACAO.PERSEGUIR);
    }
  }

  baterAPa(jogo) {
    const quantidade = jogo.rodadas.erguerZumbis(this, jogo);
    this.tempoAtePazada = quantidade * this.dados.tempoPorZumbi;

    // A pá sempre cai para um dos lados, como no desenho.
    const lado = Math.cos(this.angulo) < 0 ? -1 : 1;
    const lamina = { x: this.x + lado * this.dados.distanciaDaPazada, y: this.y };
    this.ferirComAPa(lamina, jogo);
    jogo.soltarParticulas(lamina.x, lamina.y + 6, '#7a5a3c', 12); // terra
    jogo.tremorDeTela = 0.12;
    jogo.tocarSom('pazada', { x: lamina.x });
    this.mudarAcao(ACAO.RECUPERAR, this.dados.tempoRecuperando);
  }

  morrer(jogo) {
    super.morrer(jogo);
    jogo.rodadas.desfazerErguidos(this, jogo);
  }

  /** Dano pequeno, e só se a lâmina cair em cima do jogador. */
  ferirComAPa(lamina, jogo) {
    const { jogador } = jogo;
    const distancia = Math.hypot(jogador.x - lamina.x, jogador.y - lamina.y);
    const foiAtingido = distancia < this.dados.raioDaLamina + jogador.raio;
    // O caminho livre impede que o golpe atravesse uma parede.
    if (foiAtingido && temCaminhoLivre(this, jogador)) {
      jogador.receberDano(Math.round(this.dano * this.dados.danoDaPazada), jogo);
    }
  }
}

/** Lento e enorme. O golpe solta uma onda; depois a lâmina prende no chão. */
class Carrasco extends Inimigo {
  agir(dt, jogo) {
    const { jogador } = jogo;

    switch (this.acao) {
      case ACAO.PERSEGUIR: {
        // Com a folga, ele não para em uma fresta por onde não daria para revidar.
        const FOLGA = 4;
        const podeAtacar =
          this.distanciaAte(jogador) < this.dados.distanciaDeAtaque &&
          temCaminhoLivre(this, jogador, FOLGA);
        if (podeAtacar) {
          this.angulo = calcularAnguloAte(this, jogador);
          this.mudarAcao(ACAO.PREPARAR, this.dados.tempoPreparando);
          jogo.tocarSom('erguerMachado', { x: this.x });
        } else {
          const pisadas = this.contarPisadas();
          this.perseguir(dt, jogo);
          if (this.contarPisadas() > pisadas) this.levantarPoeira(jogo);
        }
        break;
      }
      case ACAO.PREPARAR:
        if (this.tempoDaAcao === 0) this.golpearOChao(jogo);
        break;
      default:
        if (this.tempoDaAcao === 0) this.mudarAcao(ACAO.PERSEGUIR);
    }
  }

  contarPisadas() {
    return Math.floor(this.distanciaAndada / DISTANCIA_POR_PISADA);
  }

  levantarPoeira(jogo) {
    for (const lado of [-7, 0, 7]) jogo.soltarPoeira(this.x + lado, this.y + 6);
  }

  golpearOChao(jogo) {
    jogo.zonas.push(
      new OndaDeChoque({
        x: this.x,
        y: this.y,
        alcance: this.dados.alcanceDaOnda,
        velocidade: this.dados.velocidadeDaOnda,
        dano: this.dano,
      }),
    );
    jogo.tremorDeTela = 0.25;
    jogo.tocarSom('golpeNoChao', { x: this.x });
    jogo.soltarParticulas(this.x, this.y, '#aab39f', 14);
    this.mudarAcao(ACAO.RECUPERAR, this.dados.tempoRecuperando);
  }

  receberDano(quantidade, anguloDoAtaque, jogo, forcaDoEmpurrao = FORCA_DO_EMPURRAO) {
    const multiplicador = this.acao === ACAO.RECUPERAR ? this.dados.multiplicadorDeDanoPreso : 1;
    super.receberDano(
      quantidade * multiplicador,
      anguloDoAtaque,
      jogo,
      forcaDoEmpurrao * this.dados.resistenciaAoEmpurrao,
    );
  }
}

/* ==================== RODADA 16 ==================== */

/**
 * Enquanto persegue, atravessa paredes e nada o fere. Para atacar precisa
 * ficar sólido, e é só nesse momento que ele pode ser atingido.
 */
class Vulto extends Inimigo {
  constructor(...argumentos) {
    super(...argumentos);
    this.atravessaParedes = true;
  }

  agir(dt, jogo) {
    const { jogador } = jogo;

    switch (this.acao) {
      case ACAO.PERSEGUIR: {
        this.angulo = calcularAnguloAte(this, jogador);
        // O teste de caminho também garante que ele não fique sólido na parede.
        const podeAtacar =
          this.distanciaAte(jogador) < this.dados.distanciaDeAtaque &&
          temCaminhoLivre(this, jogador, 2);
        if (podeAtacar) {
          this.atravessaParedes = false;
          this.mudarAcao(ACAO.PREPARAR, this.dados.tempoPreparando);
          jogo.tocarSom('vultoAparece', { x: this.x });
        } else {
          this.andarParaFrente(this.obterVelocidade(), dt);
        }
        break;
      }
      case ACAO.PREPARAR:
        if (this.tempoDaAcao > 0) break;
        this.mudarAcao(ACAO.INVESTIR, this.dados.tempoInvestindo);
        jogo.tocarSom('investida', { x: this.x });
        break;
      case ACAO.INVESTIR:
        this.andarParaFrente(this.dados.velocidadeDaInvestida, dt);
        if (this.tempoDaAcao === 0) this.mudarAcao(ACAO.RECUPERAR, this.dados.tempoRecuperando);
        break;
      default:
        if (this.tempoDaAcao > 0) return;
        this.atravessaParedes = true;
        this.mudarAcao(ACAO.PERSEGUIR);
    }
  }

  andarParaFrente(velocidade, dt) {
    this.andar({ x: Math.cos(this.angulo), y: Math.sin(this.angulo) }, velocidade, dt);
  }

  deslocar(x, y) {
    if (!this.atravessaParedes) {
      moverComColisao(this, x, y);
      return;
    }
    // Atravessa o que há dentro da arena, mas não sai dela.
    const borda = ARENA.tamanhoBloco + this.raio;
    this.x = limitar(this.x + x, borda, LARGURA_ARENA - borda);
    this.y = limitar(this.y + y, borda, ALTURA_ARENA - borda);
  }

  /** Continua sólido no chão. Volta a ser intangível só depois de se levantar. */
  interromperAtaque() {
    this.mudarAcao(ACAO.RECUPERAR);
  }

  podeSerFerido() {
    return !this.atravessaParedes;
  }

  ferirAoEncostar(jogo) {
    if (!this.atravessaParedes) super.ferirAoEncostar(jogo);
  }
}

/** Anda sem parar por pontos perto do jogador, deixando fogo no caminho. */
class Incensario extends Inimigo {
  constructor(...argumentos) {
    super(...argumentos);
    this.campo = new CampoDeNavegacao(); // próprio: ele não vai até o jogador
    this.destino = null;
    this.tempoAteTrocarDestino = 0;
    this.tempoAteBrasa = 0;
  }

  agir(dt, jogo) {
    this.tempoAteTrocarDestino -= dt;
    const chegou = this.destino && this.distanciaAte(this.destino) < 4;
    if (!this.destino || chegou || this.tempoAteTrocarDestino <= 0) this.escolherDestino(jogo);

    const direcao = this.campo.obterDirecao(this, this.destino, dt);
    this.andar(direcao, this.obterVelocidade(), dt);
    this.angulo = Math.atan2(direcao.y, direcao.x);
    this.deixarBrasa(dt, jogo);
  }

  escolherDestino({ jogador }) {
    const candidatos = listarBlocosLivres()
      .map(({ coluna, linha }) => centroDoBloco(coluna, linha))
      .filter(
        ({ x, y }) => Math.hypot(x - jogador.x, y - jogador.y) <= this.dados.distanciaDoPasseio,
      );
    this.destino = candidatos[Math.floor(Math.random() * candidatos.length)];
    this.campo.atualizar(this.destino);
    this.rota = null;
    this.tempoAteTrocarDestino = 5;
  }

  deixarBrasa(dt, jogo) {
    this.tempoAteBrasa -= dt;
    if (this.tempoAteBrasa > 0) return;

    this.tempoAteBrasa = this.dados.tempoEntreBrasas;
    jogo.tocarSom('incensario', { x: this.x });
    jogo.zonas.push(
      new Brasa({
        x: this.x,
        y: this.y + 3, // perto dos pés
        raio: this.dados.raioDaBrasa,
        duracao: this.dados.duracaoDaBrasa,
        dano: Math.round(this.dano * this.dados.danoDaBrasa),
      }),
    );
  }
}

export const CLASSES_AVANCADAS = {
  guardiao: GuardiaoOco,
  sineiro: CarneiroDoSino,
  coveiro: Coveiro,
  carrasco: Carrasco,
  vulto: Vulto,
  incensario: Incensario,
};
