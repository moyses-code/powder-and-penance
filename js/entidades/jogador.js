/**
 * JOGADOR: movimento, mira, ataque, habilidade, vida e nível.
 *
 * Os atributos iniciais vêm da classe escolhida (ver classes.js).
 */

import { TIPO_DE_ATAQUE, calcularAlcance } from '../classes.js';
import {
  ABERTURA_ENTRE_PROJETEIS,
  ALTURA_ARENA,
  ARENA,
  EXPERIENCIA,
  JOGADOR,
  LARGURA_ARENA,
  PORTA,
} from '../configuracao.js';
import { MODO_DE_MIRA } from '../entrada.js';
import { moverComColisao, temCaminhoLivre } from '../mapa.js';
import { CargaDaHabilidade } from '../sistemas/cargaDaHabilidade.js';
import { lancarHabilidade } from './habilidades.js';
import { Projetil } from './projeteis.js';

/** Folga usada para saber se um ataque chega ao alvo sem bater na parede. */
const FOLGA_DO_ATAQUE = 2;

/** Canos quentes: segundos de rodada até a metralhadora chegar à maior cadência. */
const TEMPO_PARA_ESQUENTAR = 25;

/** Último cartucho: quantas vezes o dano de um tiro comum. */
const DANO_DO_ULTIMO_CARTUCHO = 2;

export class Jogador {
  constructor(classe) {
    this.irParaOCentro();
    this.raio = JOGADOR.raio;
    this.classe = classe;
    this.trilha = null; // escolhida no nível 5 (ver trilhas.js)
    this.ataque = classe.ataque; // a trilha troca partes dele

    // Atributos que as melhorias podem alterar (ver sistemas/melhorias.js).
    this.vidaMaxima = classe.vida;
    this.velocidade = classe.velocidade;
    this.dano = classe.dano;
    this.ataquesPorSegundo = classe.ataquesPorSegundo;
    this.alcanceDeColeta = JOGADOR.alcanceDeColeta;
    // Só para ataques do tipo PROJETIL:
    this.quantidadeDeProjeteis = 1;
    this.perfuracao = classe.ataque.perfuracao ?? 0;
    this.ricochetes = 0; // vezes que o projétil quica na parede
    // Só para ataques do tipo GOLPE:
    this.alcanceDoGolpe = classe.ataque.alcance ?? 0;
    this.aberturaDoGolpe = classe.ataque.abertura ?? 0;
    this.empurraoDoGolpe = classe.ataque.empurrao ?? 0;
    // Só para as trilhas (0 ou 1 = ainda não tem a melhoria):
    this.bonusDoFogoCruzado = 0; // 0.2 = +20% de dano
    this.cadenciaDaEsquerda = 1; // 1.25 = a pistola esquerda atira 25% mais rápido
    this.tirosPorCartucho = 0; // tiros comuns entre dois de dano dobrado
    this.aceleracaoDosCanos = 0; // 0.25 = até 25% mais rápido no fim da rodada
    this.bonusParado = 0;
    this.ritmoDaSupressao = 1; // 0.8 = os inimigos atingidos agem a 80%
    this.danoContraParede = 0; // quantas vezes o dano do jogador
    this.bonusDoTrofeu = 0;

    this.vida = this.vidaMaxima;
    this.nivel = 1;
    this.experiencia = 0;
    this.niveisDasMelhorias = {}; // exemplo: { dano: 2, ricochete: 1 }

    this.anguloDaMira = 0;
    this.modoDeMira = MODO_DE_MIRA.AUTOMATICA;
    this.estaAndando = false;
    // Usados pelo Laço, que não segue a mira automática (ver habilidades.js).
    this.anguloDoMovimento = 0; // última direção em que andou
    this.ultimaMiraManual = null; // { angulo } das setas ou { ponto } do mouse
    this.tempoAteProximoAtaque = 0;
    this.tempoInvulneravel = 0;

    // Estado das armas das trilhas.
    this.anguloDaEsquerda = 0; // para onde a segunda pistola aponta
    this.tempoAteTiroDaEsquerda = 0;
    this.tirosDesdeOCartucho = 0;
    this.calorDosCanos = 0; // de 0 (rodada começou) a 1 (cadência máxima)
    this.tempoAtirando = 0; // enquanto dura, o Artilheiro anda mais devagar

    this.carga = new CargaDaHabilidade(classe.habilidade);
    this.habilidadeEmUso = null; // enquanto uma ocupa o jogador (ver habilidades.js)
    this.tempoDeProtecao = 0; // como tempoInvulneravel, mas sem piscar

    // Usados pelo renderizador para animar o golpe.
    this.tempoDoGolpe = 0;
    this.quantidadeDeGolpes = 0;
  }

  irParaOCentro() {
    this.x = LARGURA_ARENA / 2;
    this.y = ALTURA_ARENA / 2;
  }

  /** Lado de baixo do mapa, por onde se chega ao vir de outra sala. */
  irParaAEntrada() {
    this.x = LARGURA_ARENA / 2;
    this.y = ALTURA_ARENA - ARENA.tamanhoBloco * 1.5;
    this.anguloDaMira = -Math.PI / 2;
  }

  /** Passo automático para dentro do portal. Ignora a colisão com o muro. */
  entrarNaPorta(dt) {
    const VELOCIDADE = 26;
    this.x += (PORTA.x - this.x) * Math.min(1, 6 * dt);
    this.y -= VELOCIDADE * dt;
    this.anguloDaMira = -Math.PI / 2;
    this.estaAndando = true;
    this.tempoInvulneravel = 0; // sem piscar
    this.habilidadeEmUso = null; // o laço não pode puxá-lo de volta à outra sala
  }

  atualizar(dt, jogo) {
    this.tempoInvulneravel = Math.max(0, this.tempoInvulneravel - dt);
    this.tempoDeProtecao = Math.max(0, this.tempoDeProtecao - dt);
    this.tempoAteProximoAtaque = Math.max(0, this.tempoAteProximoAtaque - dt);
    this.tempoDoGolpe = Math.max(0, this.tempoDoGolpe - dt);
    this.tempoAteTiroDaEsquerda = Math.max(0, this.tempoAteTiroDaEsquerda - dt);
    this.tempoAtirando = Math.max(0, this.tempoAtirando - dt);
    this.calorDosCanos = Math.min(1, jogo.rodadas.tempoDeCombate / TEMPO_PARA_ESQUENTAR);

    this.lembrarMiraManual(jogo.entrada);
    this.atualizarHabilidade(dt, jogo);

    if (this.habilidadeEmUso?.impedeMovimento) this.estaAndando = false;
    else this.mover(dt, jogo.entrada);

    if (this.habilidadeEmUso?.impedeMira) return;
    const deveAtacar = this.mirar(jogo);
    // Durante a habilidade, o ataque básico espera.
    const podeAtacar = this.tempoAteProximoAtaque === 0 && !this.habilidadeEmUso;
    if (deveAtacar && podeAtacar) this.atacar(jogo);
    if (this.ataque.temSegundaPistola) this.usarSegundaPistola(jogo);
  }

  /** Lança com a barra cheia e, depois, acompanha até ela terminar. */
  atualizarHabilidade(dt, jogo) {
    if (this.habilidadeEmUso) {
      this.habilidadeEmUso.atualizar(dt, jogo);
      if (!this.habilidadeEmUso.ativo) this.habilidadeEmUso = null;
      return;
    }
    const deveLancar = jogo.entrada.querUsarHabilidade() && this.carga.estaCheia();
    if (!deveLancar || !lancarHabilidade(jogo)) return;
    this.carga.esvaziar();
    jogo.tocarSom(this.classe.habilidade.tipo, { x: this.x }); // o som tem o nome do poder
  }

  mover(dt, entrada) {
    const direcao = entrada.obterMovimento();
    this.estaAndando = direcao.x !== 0 || direcao.y !== 0;
    if (this.estaAndando) this.anguloDoMovimento = Math.atan2(direcao.y, direcao.x);
    const ritmoDaHabilidade = this.habilidadeEmUso?.multiplicadorDeVelocidade ?? 1;
    const ritmoDaArma = this.tempoAtirando > 0 ? (this.ataque.ritmoAoAtirar ?? 1) : 1;
    const avanco = this.velocidade * ritmoDaHabilidade * ritmoDaArma * dt;
    moverComColisao(this, direcao.x * avanco, direcao.y * avanco);
  }

  /* ==================== MIRA ==================== */

  /** Aponta a arma. Devolve false quando não há motivo para atacar. */
  mirar(jogo) {
    const { entrada } = jogo;
    this.modoDeMira = entrada.obterModoDeMira();

    if (this.modoDeMira === MODO_DE_MIRA.TECLADO) {
      const direcao = entrada.obterDirecaoDoTeclado();
      this.anguloDaMira = Math.atan2(direcao.y, direcao.x);
      return true;
    }

    if (this.modoDeMira === MODO_DE_MIRA.MOUSE) {
      this.apontarPara(entrada.mouse);
      return true;
    }

    const alvo = this.encontrarInimigoMaisProximo(jogo.inimigos);
    if (!alvo) return false;

    this.apontarPara(alvo);
    if (this.usaGolpe()) return this.alcancaComGolpe(alvo);
    return this.ataque.esperaOAlcance ? this.alcancaComTiro(alvo) : true;
  }

  /** Guarda a última direção que o jogador apontou, mesmo depois que ele para. */
  lembrarMiraManual(entrada) {
    const modo = entrada.obterModoDeMira();
    if (modo === MODO_DE_MIRA.TECLADO) {
      const direcao = entrada.obterDirecaoDoTeclado();
      this.ultimaMiraManual = { angulo: Math.atan2(direcao.y, direcao.x) };
    } else if (modo === MODO_DE_MIRA.MOUSE) {
      // Guarda o ponto, e não o ângulo: o cursor fica parado e o jogador anda.
      this.ultimaMiraManual = { ponto: entrada.mouse };
    }
  }

  apontarPara(ponto) {
    this.anguloDaMira = Math.atan2(ponto.y - this.y, ponto.x - this.x);
  }

  /** Ignora quem está atrás de parede ou não pode ser ferido, para não desperdiçar ataques. */
  encontrarInimigoMaisProximo(inimigos) {
    let maisProximo = null;
    let menorDistancia = Infinity;

    for (const inimigo of inimigos) {
      if (!inimigo.podeSerFerido()) continue;
      const distancia = Math.hypot(inimigo.x - this.x, inimigo.y - this.y);
      if (distancia < menorDistancia && temCaminhoLivre(this, inimigo, FOLGA_DO_ATAQUE)) {
        maisProximo = inimigo;
        menorDistancia = distancia;
      }
    }
    return maisProximo;
  }

  /* ==================== ATAQUE ==================== */

  usaGolpe() {
    return this.ataque.tipo === TIPO_DE_ATAQUE.GOLPE;
  }

  /** Nome do desenho e do som da arma na mão. */
  obterIdDaArma() {
    return this.trilha?.idDaArma ?? this.classe.id;
  }

  calcularTempoEntreAtaques() {
    const aquecimento = 1 + this.aceleracaoDosCanos * this.calorDosCanos;
    return 1 / (this.ataquesPorSegundo * aquecimento);
  }

  atacar(jogo) {
    this.tempoAteProximoAtaque = this.calcularTempoEntreAtaques();
    // A folga evita acelerar por um instante entre um tiro e o seguinte.
    const FOLGA_ENTRE_TIROS = 0.1;
    this.tempoAtirando = this.tempoAteProximoAtaque + FOLGA_ENTRE_TIROS;
    jogo.tocarSom('ataque', { x: this.x, arma: this.obterIdDaArma() });
    if (this.usaGolpe()) {
      this.golpear(jogo);
    } else {
      const mao = this.ataque.temSegundaPistola ? 'direita' : null;
      this.lancarProjeteis(jogo, this.anguloDaMira, mao);
    }
  }

  /**
   * Pistoleiro: a segunda pistola tem mira e ritmo próprios. Atira sempre no
   * inimigo mais próximo, mesmo que o jogador esteja mirando em outro.
   */
  usarSegundaPistola(jogo) {
    const alvo = this.encontrarInimigoMaisProximo(jogo.inimigos);
    if (!alvo) {
      this.anguloDaEsquerda = this.anguloDaMira;
      return;
    }

    this.anguloDaEsquerda = Math.atan2(alvo.y - this.y, alvo.x - this.x);
    if (this.tempoAteTiroDaEsquerda > 0 || this.habilidadeEmUso) return;

    this.tempoAteTiroDaEsquerda = this.calcularTempoEntreAtaques() / this.cadenciaDaEsquerda;
    jogo.tocarSom('ataque', { x: this.x, arma: this.obterIdDaArma() });
    this.lancarProjeteis(jogo, this.anguloDaEsquerda, 'esquerda');
  }

  /** Atinge todos no arco à frente e derruba as setas que estiverem nele. */
  golpear(jogo) {
    this.iniciarMovimentoDoGolpe();

    for (const inimigo of jogo.inimigos) {
      if (!inimigo.podeSerFerido()) continue;
      if (!this.alcancaComGolpe(inimigo) || !this.estaNoArcoDoGolpe(inimigo)) continue;
      const angulo = Math.atan2(inimigo.y - this.y, inimigo.x - this.x);
      inimigo.receberDano(this.dano, angulo, jogo, this.empurraoDoGolpe);
    }

    this.derrubarSetas(jogo, (seta) => this.alcancaComGolpe(seta) && this.estaNoArcoDoGolpe(seta));
  }

  /** Só visual: o renderizador anima o golpe a partir destes valores. */
  iniciarMovimentoDoGolpe() {
    this.tempoDoGolpe = this.ataque.duracaoDoMovimento;
    this.quantidadeDeGolpes += 1;
  }

  /** Destrói as setas inimigas para as quais "foiAlcancada" devolver true. */
  derrubarSetas(jogo, foiAlcancada) {
    for (const projetil of jogo.projeteis) {
      if (projetil.pertenceAoJogador || !foiAlcancada(projetil)) continue;
      projetil.ativo = false;
      jogo.soltarParticulas(projetil.x, projetil.y, '#ff9a4a', 5);
    }
  }

  alcancaComGolpe(corpo) {
    const distancia = Math.hypot(corpo.x - this.x, corpo.y - this.y);
    return (
      distancia - corpo.raio <= this.alcanceDoGolpe && temCaminhoLivre(this, corpo, FOLGA_DO_ATAQUE)
    );
  }

  estaNoArcoDoGolpe(corpo) {
    const angulo = Math.atan2(corpo.y - this.y, corpo.x - this.x);
    const diferenca = angulo - this.anguloDaMira;
    // Seno e cosseno trazem a diferença para o intervalo de -180° a 180°.
    const menorDiferenca = Math.atan2(Math.sin(diferenca), Math.cos(diferenca));
    return Math.abs(menorDiferenca) <= this.aberturaDoGolpe / 2;
  }

  /** Só para armas de alcance curto: vale a pena atirar daqui? */
  alcancaComTiro(alvo) {
    const distancia = Math.hypot(alvo.x - this.x, alvo.y - this.y);
    return distancia - alvo.raio <= calcularAlcance(this);
  }

  /** "mao" diz qual pistola do Pistoleiro atirou; é null nas outras armas. */
  lancarProjeteis(jogo, anguloDaArma, mao) {
    const { ataque } = this;
    const ehUltimoCartucho = this.contarCartucho();
    const dano = this.calcularDanoDoTiro() * (ehUltimoCartucho ? DANO_DO_ULTIMO_CARTUCHO : 1);

    // Com vários projéteis, abre um leque centralizado na mira.
    const abertura = ataque.aberturaEntreProjeteis ?? ABERTURA_ENTRE_PROJETEIS;
    const aberturaTotal = abertura * (this.quantidadeDeProjeteis - 1);
    const desvio = ataque.desvioDoTiro ? ataque.desvioDoTiro * (Math.random() * 2 - 1) : 0;
    const primeiroAngulo = anguloDaArma + desvio - aberturaTotal / 2;

    const ponta = {
      x: this.x + Math.cos(anguloDaArma) * ataque.distanciaDaPonta,
      y: this.y + Math.sin(anguloDaArma) * ataque.distanciaDaPonta,
    };
    // O tiro sai do corpo quando nascer na ponta da arma daria errado:
    //  - encostado na parede, a ponta ficaria dentro dela
    //  - com um inimigo colado, o tiro nasceria depois dele e não acertaria
    const temInimigoColado = jogo.inimigos.some(
      (inimigo) => inimigo.podeSerFerido() && inimigo.distanciaAte(this) < ataque.distanciaDaPonta,
    );
    const origem = temCaminhoLivre(this, ponta) && !temInimigoColado ? ponta : this;

    for (let i = 0; i < this.quantidadeDeProjeteis; i++) {
      jogo.projeteis.push(
        new Projetil({
          x: origem.x,
          y: origem.y,
          angulo: primeiroAngulo + abertura * i,
          velocidade: ataque.velocidade,
          duracao: ataque.duracao,
          raio: ataque.raio,
          raioDaExplosao: ataque.raioDaExplosao,
          aparencia: ehUltimoCartucho ? 'balaForte' : ataque.aparencia,
          empurrao: ataque.empurrao,
          mao,
          dano,
          perfuracao: this.perfuracao,
          ricochetes: this.ricochetes,
          pertenceAoJogador: true,
        }),
      );
    }
  }

  calcularDanoDoTiro() {
    const bonus = this.estaAndando ? 1 : 1 + this.bonusParado;
    return this.dano * (this.ataque.multiplicadorDeDano ?? 1) * bonus;
  }

  /** Último cartucho: devolve true quando este tiro é o de dano dobrado. */
  contarCartucho() {
    if (this.tirosPorCartucho === 0) return false; // ainda não tem a melhoria
    if (this.tirosDesdeOCartucho >= this.tirosPorCartucho) {
      this.tirosDesdeOCartucho = 0;
      return true;
    }
    this.tirosDesdeOCartucho += 1;
    return false;
  }

  /* ==================== VIDA E NÍVEL ==================== */

  estaProtegido() {
    return (
      this.tempoInvulneravel > 0 ||
      this.tempoDeProtecao > 0 ||
      Boolean(this.habilidadeEmUso?.protegeDeDano)
    );
  }

  receberDano(quantidade, jogo) {
    if (this.estaProtegido()) return;

    this.vida = Math.max(0, this.vida - quantidade);
    this.tempoInvulneravel = JOGADOR.tempoInvulneravel;
    jogo.tremorDeTela = 0.2;
    jogo.tocarSom('jogadorFerido', { x: this.x });
    jogo.soltarParticulas(this.x, this.y, '#d0404a', 10);
  }

  curar(quantidade) {
    this.vida = Math.min(this.vidaMaxima, this.vida + quantidade);
  }

  obterExperienciaNecessaria() {
    return EXPERIENCIA.necessariaNoPrimeiroNivel + EXPERIENCIA.acrescimoPorNivel * (this.nivel - 1);
  }

  podeSubirDeNivel() {
    return this.experiencia >= this.obterExperienciaNecessaria();
  }

  subirDeNivel() {
    this.experiencia -= this.obterExperienciaNecessaria();
    this.nivel += 1;
  }

  /** Troca a arma. As melhorias já escolhidas continuam valendo. */
  escolherTrilha(trilha) {
    this.trilha = trilha;
    this.ataque = { ...this.classe.ataque, ...trilha.ataque };
    this.ataquesPorSegundo *= trilha.multiplicadorDeCadencia;
    // Quem já tinha Disparo múltiplo começa com os projéteis extras.
    this.quantidadeDeProjeteis += (this.ataque.chumbosPorTiro ?? 1) - 1;
  }

  obterNivelDaMelhoria(id) {
    return this.niveisDasMelhorias[id] ?? 0;
  }

  receberMelhoria(melhoria) {
    melhoria.aplicar(this);
    this.niveisDasMelhorias[melhoria.id] = this.obterNivelDaMelhoria(melhoria.id) + 1;
  }
}
