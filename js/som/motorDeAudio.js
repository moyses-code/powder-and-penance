/**
 * MOTOR DE ÁUDIO: a "mesa de som" do jogo, feita com a Web Audio do navegador.
 *
 * Nenhum som vem de arquivo: tudo é calculado na hora, a partir de ondas e
 * ruído. Caminho que o som percorre:
 *
 *   (música e efeitos passam antes pelo volume que o jogador escolheu)
 *
 *   efeitos ------------------------+
 *      \--> eco de salão de pedra --+--> limitador --> caixas de som
 *   música --> filtro --> volume ---+
 *
 * O navegador só libera áudio depois de um clique ou tecla, por isso ele começa
 * em ligar(), chamado na primeira vez em que o jogador faz um dos dois.
 */

const VOLUME_GERAL = 0.9;
const VOLUME_DA_MUSICA = 0.42;
const VOLUME_DOS_EFEITOS = 2;

export class MotorDeAudio {
  constructor() {
    this.contexto = null; // só existe depois de ligar()
    // De 0 a 1. Guardado aqui porque pode ser definido antes de ligar().
    this.volumeEscolhido = { musica: 1, efeitos: 1 };
  }

  /** Aceita um contexto pronto, usado nos testes para gravar o som em um arquivo. */
  ligar(contexto = new AudioContext({ latencyHint: 'interactive' })) {
    this.contexto = contexto;
    this.ruido = this.criarRuido();
    this.montarMesa();
  }

  estaLigado() {
    return this.contexto !== null;
  }

  agora() {
    return this.contexto.currentTime;
  }

  montarMesa() {
    const { contexto } = this;

    // Muitos sons juntos não podem estourar: acima do limite, ele segura.
    const limitador = contexto.createDynamicsCompressor();
    limitador.threshold.value = -14;
    limitador.knee.value = 10;
    limitador.ratio.value = 8;
    limitador.attack.value = 0.004;
    limitador.release.value = 0.18;

    // Tira o agudo mais áspero, que é o que mais cansa o ouvido.
    const suavizador = contexto.createBiquadFilter();
    suavizador.type = 'highshelf';
    suavizador.frequency.value = 6500;
    suavizador.gain.value = -7;

    const saida = this.criarVolume(VOLUME_GERAL);
    limitador.connect(suavizador).connect(saida).connect(contexto.destination);

    const eco = contexto.createConvolver();
    eco.buffer = this.criarEcoDeSalao();
    this.entradaDoEco = this.criarVolume(1);
    this.entradaDoEco.connect(eco).connect(limitador);

    const { musica, efeitos } = this.volumeEscolhido;
    this.efeitos = this.criarVolume(efeitos * VOLUME_DOS_EFEITOS);
    // Segura o grave profundo: em caixa pequena ele some, e no fone ele sobra.
    const equilibrio = contexto.createBiquadFilter();
    equilibrio.type = 'lowshelf';
    equilibrio.frequency.value = 140;
    equilibrio.gain.value = -7;
    this.efeitos.connect(equilibrio).connect(limitador);
    this.ecoDosEfeitos = this.criarVolume(efeitos * VOLUME_DOS_EFEITOS);
    this.ecoDosEfeitos.connect(this.entradaDoEco);

    this.filtroDaMusica = contexto.createBiquadFilter();
    this.filtroDaMusica.type = 'lowpass';
    this.filtroDaMusica.frequency.value = 9000;
    this.recuoDaMusica = this.criarVolume(1); // ver recuarMusica()
    this.volumeDaMusica = this.criarVolume(0); // sobe em ajustarMusica()
    this.escolhaDaMusica = this.criarVolume(musica); // ver definirVolumes()
    this.musica = this.criarVolume(1);
    this.musica.connect(this.filtroDaMusica).connect(this.recuoDaMusica);
    this.recuoDaMusica.connect(this.volumeDaMusica).connect(this.escolhaDaMusica);
    this.escolhaDaMusica.connect(limitador);
    this.ecoDaMusica = this.criarVolume(0.5);
    this.escolhaDaMusica.connect(this.ecoDaMusica).connect(this.entradaDoEco);
  }

  criarVolume(valor) {
    const volume = this.contexto.createGain();
    volume.gain.value = valor;
    return volume;
  }

  /** O mesmo, já ligado a um destino (outra peça ou um parâmetro dela). */
  criarVolumeLigado(valor, destino) {
    const volume = this.criarVolume(valor);
    volume.connect(destino);
    return volume;
  }

  /** Dois segundos de chiado. É a base de tiros, vento, passos e pancadas. */
  criarRuido() {
    const { contexto } = this;
    const ruido = contexto.createBuffer(1, contexto.sampleRate * 2, contexto.sampleRate);
    const amostras = ruido.getChannelData(0);
    for (let i = 0; i < amostras.length; i++) amostras[i] = Math.random() * 2 - 1;
    return ruido;
  }

  /**
   * Resposta de um salão de pedra a um estalo: um chiado que some aos poucos e
   * vai perdendo o agudo. O navegador aplica isso a qualquer som.
   */
  criarEcoDeSalao() {
    const { contexto } = this;
    const DURACAO = 2.6;
    const total = Math.floor(contexto.sampleRate * DURACAO);
    const eco = contexto.createBuffer(2, total, contexto.sampleRate);

    for (let canal = 0; canal < 2; canal++) {
      const amostras = eco.getChannelData(canal);
      let anterior = 0;
      for (let i = 0; i < total; i++) {
        const andamento = i / total; // de 0 a 1
        const forca = (1 - andamento) ** 3.2;
        // Misturar com o valor anterior abafa o som; no fim, abafa mais.
        const abafamento = 0.45 + 0.45 * andamento;
        anterior = anterior * abafamento + (Math.random() * 2 - 1) * (1 - abafamento);
        amostras[i] = anterior * forca;
      }
    }
    return eco;
  }

  /** Volumes escolhidos pelo jogador nas configurações, de 0 a 1. */
  definirVolumes({ musica, efeitos }) {
    const mudou =
      musica !== this.volumeEscolhido.musica || efeitos !== this.volumeEscolhido.efeitos;
    this.volumeEscolhido = { musica, efeitos };
    if (!mudou || !this.estaLigado()) return; // desligado, vale em montarMesa()

    // A mudança leva um instante: de uma vez só, ela estalaria.
    const RAPIDEZ = 0.02;
    const agora = this.agora();
    this.escolhaDaMusica.gain.setTargetAtTime(musica, agora, RAPIDEZ);
    for (const { gain } of [this.efeitos, this.ecoDosEfeitos]) {
      gain.setTargetAtTime(efeitos * VOLUME_DOS_EFEITOS, agora, RAPIDEZ);
    }
  }

  /** Volume (de 0 a 1) e brilho (frequência mais aguda que passa) da música. */
  ajustarMusica({ volume, brilho, rapidez = 0.6 }) {
    const agora = this.agora();
    this.volumeDaMusica.gain.setTargetAtTime(volume * VOLUME_DA_MUSICA, agora, rapidez);
    this.filtroDaMusica.frequency.setTargetAtTime(brilho, agora, rapidez / 2);
  }

  /** A música se afasta um instante para um som importante aparecer. */
  recuarMusica(duracao) {
    const { gain } = this.recuoDaMusica;
    const agora = this.agora();
    gain.cancelScheduledValues(agora);
    gain.setTargetAtTime(0.55, agora, 0.05);
    gain.setTargetAtTime(1, agora + duracao, 0.5);
  }

  /** Congela tudo quando a aba fica escondida. */
  suspender() {
    this.contexto?.suspend();
  }

  retomar() {
    if (this.contexto?.state === 'suspended') this.contexto.resume();
  }
}
