/**
 * JOGADOR: movimento, mira, ataque, habilidade, vida e nível.
 *
 * Os atributos iniciais vêm da classe escolhida (ver classes.js).
 */

import { TIPO_DE_ATAQUE } from '../classes.js';
import {
  ABERTURA_ENTRE_PROJETEIS,
  ALERTA_DE_VIDA,
  ALTURA_ARENA,
  ARENA,
  EXPERIENCIA,
  JOGADOR,
  LARGURA_ARENA,
  PORTA,
  ULTIMA_VELA,
} from '../configuracao.js';
import { MODO_DE_MIRA } from '../entrada.js';
import { moverComColisao, temCaminhoLivre } from '../mapa.js';
import { CargaDaHabilidade } from '../sistemas/cargaDaHabilidade.js';
import { lancarHabilidade } from './habilidades.js';
import { Projetil } from './projeteis.js';

/** Folga usada para saber se um ataque chega ao alvo sem bater na parede. */
const FOLGA_DO_ATAQUE = 2;

export class Jogador {
  constructor(classe) {
    this.irParaOCentro();
    this.raio = JOGADOR.raio;
    this.classe = classe;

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
    // Para todas as classes (0 = ainda não tem a melhoria):
    this.reducaoDeDano = 0; // 0.08 = recebe 8% menos
    this.danoExtraEmPerigo = 0; // somado ao dano enquanto a vida está baixa
    this.temUltimaVela = false; // volta a ser falso depois de usada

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

    this.carga = new CargaDaHabilidade(classe.habilidade);
    this.habilidadeEmUso = null; // enquanto uma ocupa o jogador (ver habilidades.js)
    this.tempoDeProtecao = 0; // como tempoInvulneravel, mas sem piscar

    // Usados só quando ele anda sozinho, para contornar paredes (ver navegacao.js).
    this.tempoDeDesvio = 0;
    this.rota = null;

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

  /** Larga o poder e para de piscar, para a cena do despertar o conduzir. */
  prepararParaACena() {
    this.tempoInvulneravel = 0;
    this.habilidadeEmUso = null;
    this.tempoDoGolpe = 0;
  }

  /** Passo automático até "destino", pelo caminho que "navegacao" indicar. */
  andarSozinho(destino, velocidade, navegacao, dt) {
    const passo = velocidade * dt;
    if (Math.hypot(destino.x - this.x, destino.y - this.y) <= passo) {
      this.x = destino.x;
      this.y = destino.y;
      this.estaAndando = false;
      return;
    }
    const direcao = navegacao.obterDirecao(this, destino, dt);
    moverComColisao(this, direcao.x * passo, direcao.y * passo);
    this.anguloDaMira = Math.atan2(direcao.y, direcao.x);
    this.estaAndando = true;
  }

  atualizar(dt, jogo) {
    this.tempoInvulneravel = Math.max(0, this.tempoInvulneravel - dt);
    this.tempoDeProtecao = Math.max(0, this.tempoDeProtecao - dt);
    this.tempoAteProximoAtaque = Math.max(0, this.tempoAteProximoAtaque - dt);
    this.tempoDoGolpe = Math.max(0, this.tempoDoGolpe - dt);

    this.lembrarMiraManual(jogo.entrada);
    this.atualizarHabilidade(dt, jogo);

    if (this.habilidadeEmUso?.impedeMovimento) this.estaAndando = false;
    else this.mover(dt, jogo.entrada);

    if (this.habilidadeEmUso?.impedeMira) return;
    const deveAtacar = this.mirar(jogo);
    // Durante a habilidade, o ataque básico espera.
    const podeAtacar = this.tempoAteProximoAtaque === 0 && !this.habilidadeEmUso;
    if (deveAtacar && podeAtacar) this.atacar(jogo);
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
    const avanco = this.velocidade * (this.habilidadeEmUso?.multiplicadorDeVelocidade ?? 1) * dt;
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
    return this.usaGolpe() ? this.alcancaComGolpe(alvo) : true;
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

  /** Dano de um golpe ou tiro comum agora. As habilidades usam um múltiplo dele. */
  calcularDano() {
    return this.dano + (this.estaEmPerigo() ? this.danoExtraEmPerigo : 0);
  }

  usaGolpe() {
    return this.classe.ataque.tipo === TIPO_DE_ATAQUE.GOLPE;
  }

  atacar(jogo) {
    this.tempoAteProximoAtaque = 1 / this.ataquesPorSegundo;
    jogo.tocarSom('ataque', { x: this.x, classe: this.classe.id });
    if (this.usaGolpe()) {
      this.golpear(jogo);
    } else {
      this.lancarProjeteis(jogo);
    }
  }

  /** Atinge todos no arco à frente e derruba as setas que estiverem nele. */
  golpear(jogo) {
    this.iniciarMovimentoDoGolpe();
    const dano = this.calcularDano();

    for (const inimigo of jogo.inimigos) {
      if (!inimigo.podeSerFerido()) continue;
      if (!this.alcancaComGolpe(inimigo) || !this.estaNoArcoDoGolpe(inimigo)) continue;
      const angulo = Math.atan2(inimigo.y - this.y, inimigo.x - this.x);
      inimigo.receberDano(dano, angulo, jogo, this.empurraoDoGolpe);
    }

    this.derrubarSetas(jogo, (seta) => this.alcancaComGolpe(seta) && this.estaNoArcoDoGolpe(seta));
  }

  /** Só visual: o renderizador anima o golpe a partir destes valores. */
  iniciarMovimentoDoGolpe() {
    this.tempoDoGolpe = this.classe.ataque.duracaoDoMovimento;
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

  lancarProjeteis(jogo) {
    const { ataque } = this.classe;
    const dano = this.calcularDano();

    // Com vários projéteis, abre um leque centralizado na mira.
    const aberturaTotal = ABERTURA_ENTRE_PROJETEIS * (this.quantidadeDeProjeteis - 1);
    const primeiroAngulo = this.anguloDaMira - aberturaTotal / 2;

    const ponta = {
      x: this.x + Math.cos(this.anguloDaMira) * ataque.distanciaDaPonta,
      y: this.y + Math.sin(this.anguloDaMira) * ataque.distanciaDaPonta,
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
          angulo: primeiroAngulo + ABERTURA_ENTRE_PROJETEIS * i,
          velocidade: ataque.velocidade,
          duracao: ataque.duracao,
          raio: ataque.raio,
          raioDaExplosao: ataque.raioDaExplosao,
          aparencia: ataque.aparencia,
          dano,
          perfuracao: this.perfuracao,
          ricochetes: this.ricochetes,
          pertenceAoJogador: true,
        }),
      );
    }
  }

  /* ==================== VIDA E NÍVEL ==================== */

  estaProtegido() {
    return (
      this.tempoInvulneravel > 0 ||
      this.tempoDeProtecao > 0 ||
      Boolean(this.habilidadeEmUso?.protegeDeDano)
    );
  }

  /** Vida baixa: o mesmo limite que acende as bordas vermelhas da tela. */
  estaEmPerigo() {
    return this.vida <= this.vidaMaxima * ALERTA_DE_VIDA.vidaDeAviso;
  }

  receberDano(quantidade, jogo) {
    if (this.estaProtegido()) return;

    const danoSofrido = Math.round(quantidade * (1 - this.reducaoDeDano));
    this.vida = Math.max(0, this.vida - danoSofrido);
    this.tempoInvulneravel = JOGADOR.tempoInvulneravel;
    jogo.tremorDeTela = 0.2;
    jogo.tocarSom('jogadorFerido', { x: this.x });
    jogo.soltarParticulas(this.x, this.y, '#d0404a', 10);

    if (this.vida === 0 && this.temUltimaVela) this.acenderUltimaVela(jogo);
  }

  /** Volta da morte, uma vez por partida, com um instante para sair do aperto. */
  acenderUltimaVela(jogo) {
    this.temUltimaVela = false;
    this.vida = Math.round(this.vidaMaxima * ULTIMA_VELA.parteDaVida);
    this.tempoInvulneravel = ULTIMA_VELA.tempoDeProtecao;
    jogo.tocarSom('ultimaVela', { x: this.x });
    jogo.soltarParticulas(this.x, this.y, '#ffd95a', 40);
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

  obterNivelDaMelhoria(id) {
    return this.niveisDasMelhorias[id] ?? 0;
  }

  receberMelhoria(melhoria) {
    melhoria.aplicar(this);
    this.niveisDasMelhorias[melhoria.id] = this.obterNivelDaMelhoria(melhoria.id) + 1;
  }
}
