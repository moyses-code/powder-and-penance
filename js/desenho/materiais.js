/**
 * MATERIAIS: do que cada peça de um inimigo é feita.
 *
 * Um material tem 5 tons, do mais escuro ao mais claro, e uma textura. As
 * sombras puxam para o frio e as luzes, para o quente: é isso que dá volume ao
 * pixel art. Só clarear e escurecer a mesma cor deixa tudo com cara de plástico.
 *
 * Quem usa estes dados é o Escultor (escultor.js).
 */

/** Número fixo de 0 a 1 para cada pixel. Parece sorteado, mas nunca muda. */
export function sortearPorPixel(x, y) {
  const valor = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return valor - Math.floor(valor);
}

/* ==================== TEXTURAS ==================== */

/**
 * Uma textura recebe um pixel e responde quantos tons ele sobe ou desce:
 * 0 não muda, -1 é um tom mais escuro e +1, um tom mais claro.
 */
const TEXTURAS = {
  /** Pano grosso: fios na diagonal e alguns puídos. */
  trama(x, y) {
    const fio = (x + y * 2) % 5 === 0 ? -0.5 : 0;
    const puido = sortearPorPixel(x, y) > 0.9 ? 0.7 : 0;
    return fio + puido;
  },

  /** Osso: quase liso, com furinhos. */
  poros: (x, y) => (sortearPorPixel(x, y) > 0.9 ? -1 : 0),

  /** Placa de metal: riscos claros e amassados escuros. */
  riscos(x, y) {
    const sorteio = sortearPorPixel(Math.floor((x + y) / 2), y);
    if (sorteio > 0.92) return 0.8;
    return sorteio < 0.1 ? -0.7 : 0;
  },

  /** Cota de malha: anéis alternados. */
  aneis: (x, y) => ((x + Math.floor(y / 2)) % 2 === 0 ? 0.55 : -0.55),

  /** Pedra bruta: camadas deitadas, com degraus claros e fendas escuras. */
  lascas(x, y) {
    const degrau = (y + Math.floor(x / 6)) % 6;
    if (degrau === 0) return 0.45;
    if (degrau === 1) return -0.35;
    return sortearPorPixel(Math.floor(x / 2), y) > 0.93 ? -0.7 : 0;
  },

  /** Pó e terra solta: grãos claros e escuros misturados. */
  graos(x, y) {
    const sorteio = sortearPorPixel(x, y);
    if (sorteio > 0.75) return 0.9;
    return sorteio < 0.3 ? -0.9 : 0;
  },

  /** Lã embolada: manchas de 3 pixels, umas claras e outras escuras. */
  tufos(x, y) {
    const linha = Math.floor(y / 3);
    const mancha = sortearPorPixel(Math.floor((x + (linha % 2)) / 3), linha);
    const fio = sortearPorPixel(x, y) > 0.82 ? -0.7 : 0;
    return (mancha - 0.5) * 1.5 + fio;
  },

  /** Madeira e couro: veios compridos. */
  veios: (x, y) => (sortearPorPixel(Math.floor(x / 4), y) > 0.68 ? -0.7 : 0.1),
};

/* ==================== MATERIAIS ==================== */

/** "manchas" é uma segunda cor que cobre parte da peça, como a ferrugem. */
const FERRUGEM = ['#2c1613', '#4e271c', '#7a4128', '#a36238', '#c98c56'];
const AZINHAVRE = ['#152c2a', '#25504a', '#3c786b', '#5f9f8b', '#93c8b0']; // o verde do bronze velho

export const MATERIAIS = {
  osso: {
    tons: ['#33292a', '#66553f', '#9c8a63', '#cbbb8e', '#f1e7c4'],
    textura: TEXTURAS.poros,
  },
  trapo: {
    tons: ['#1c161c', '#35292d', '#523f3d', '#73594d', '#967a63'],
    textura: TEXTURAS.trama,
  },
  trapoEscuro: {
    tons: ['#120f15', '#201a20', '#31272c', '#443638', '#5b4946'],
    textura: TEXTURAS.trama,
  },
  ferroVelho: {
    tons: ['#26252c', '#4d4e55', '#7f8288', '#b0b4b4', '#e6e8df'],
    textura: TEXTURAS.riscos,
    manchas: { tons: FERRUGEM, quantidade: 0.2 },
  },
  aco: {
    tons: ['#1e242e', '#3a4552', '#60707e', '#93a5b0', '#d6e4e8'],
    textura: TEXTURAS.riscos,
    manchas: { tons: FERRUGEM, quantidade: 0.05 },
  },
  malha: {
    tons: ['#171920', '#2b2f38', '#474d58', '#6d757f', '#9aa3a9'],
    textura: TEXTURAS.aneis,
  },
  panoVermelho: {
    tons: ['#260b15', '#4a1420', '#772230', '#a13842', '#cb5f57'],
    textura: TEXTURAS.trama,
  },
  ouro: {
    tons: ['#3b2616', '#704c28', '#a7793a', '#d9b161', '#f8e3a6'],
    textura: TEXTURAS.riscos,
  },
  couro: {
    tons: ['#1d1312', '#38251d', '#5a3d2a', '#7f5a3a', '#a87f54'],
    textura: TEXTURAS.veios,
  },
  madeira: {
    tons: ['#23150f', '#43291b', '#6c462b', '#966840', '#c0905e'],
    textura: TEXTURAS.veios,
  },
  plumagem: {
    tons: ['#10171d', '#1f2d36', '#314a55', '#4d6f7a', '#82a5aa'],
    textura: TEXTURAS.trama,
  },
  plumagemClara: {
    tons: ['#1b2830', '#30464f', '#49666f', '#6d8f96', '#a5c2c2'],
    textura: TEXTURAS.trama,
  },
  panoOcre: {
    tons: ['#271d13', '#483820', '#6f592d', '#977e40', '#c2aa64'],
    textura: TEXTURAS.trama,
  },

  /* ---------- Coveiro ---------- */

  mantoNegro: {
    tons: ['#0f0e14', '#1a1921', '#27252f', '#373440', '#4b4757'],
    textura: TEXTURAS.trama,
  },
  mantoNegroClaro: {
    tons: ['#1c1a23', '#2b2934', '#3b3846', '#4e4a5c', '#676278'],
    textura: TEXTURAS.trama,
  },
  mantoNegroFundo: {
    tons: ['#08080b', '#0e0d12', '#16151b', '#201e27', '#2d2a36'],
    textura: TEXTURAS.trama,
  },
  po: {
    tons: ['#3d3733', '#5e554b', '#847967', '#a89c84', '#cbc0a5'],
    textura: TEXTURAS.graos,
  },

  /* ---------- Carneiro do Sino ---------- */

  bronze: {
    tons: ['#2e1a11', '#643d1d', '#a26d2b', '#d5a349', '#f8dd94'],
    textura: TEXTURAS.riscos,
    manchas: { tons: AZINHAVRE, quantidade: 0.08 },
  },
  la: {
    tons: ['#241d22', '#443a3c', '#6d6058', '#988a78', '#c6b99c'],
    textura: TEXTURAS.tufos,
  },
  chifre: {
    tons: ['#231a17', '#46352b', '#725842', '#a08360', '#cfb48a'],
    textura: TEXTURAS.poros,
  },
  casco: {
    tons: ['#0f0c0e', '#1d181a', '#2f282a', '#463d3d', '#625655'],
    textura: TEXTURAS.poros,
  },

  /* ---------- Zumbi ---------- */

  pelePodre: {
    tons: ['#2f3f2f', '#4d6343', '#739055', '#98b56d', '#c3d894'],
    textura: TEXTURAS.poros,
    manchas: { tons: ['#2b3a30', '#445641', '#61784e', '#7f9862', '#a3b880'], quantidade: 0.16 },
  },
  carne: {
    tons: ['#2a1013', '#4b1a1e', '#762b2f', '#9c4543', '#c26a5e'],
    textura: TEXTURAS.poros,
  },
  camisaVelha: {
    tons: ['#2b2831', '#464250', '#676172', '#87808f', '#a8a0a8'],
    textura: TEXTURAS.trama,
    manchas: { tons: ['#241912', '#3b2a1c', '#59412c', '#74583c', '#8d7050'], quantidade: 0.12 },
  },
  calcaVelha: {
    tons: ['#1d1a18', '#302c29', '#48433c', '#625b51', '#7d7567'],
    textura: TEXTURAS.trama,
  },

  /* ---------- Guardião Oco ---------- */

  armaduraOca: {
    tons: ['#20262f', '#3a434f', '#5f6b77', '#8c9aa4', '#c6d3d9'],
    textura: TEXTURAS.riscos,
    manchas: { tons: FERRUGEM, quantidade: 0.04 },
  },
  pedraLascada: {
    tons: ['#1d2124', '#363c3f', '#585f60', '#828985', '#b7bbb2'],
    textura: TEXTURAS.lascas,
    manchas: { tons: ['#1c2419', '#303f28', '#4b5f38', '#6b8049', '#8ea163'], quantidade: 0.07 },
  },
  musgo: {
    tons: ['#1a2617', '#2f4426', '#4a6436', '#6d8848', '#97ad66'],
    textura: TEXTURAS.graos,
  },
  panoFrio: {
    tons: ['#12151d', '#1f2430', '#303747', '#465063', '#626d80'],
    textura: TEXTURAS.trama,
  },

  /* ---------- Carrasco ---------- */

  peleHumana: {
    tons: ['#3d2a2c', '#6b4a44', '#9a7463', '#bf9880', '#e0bfa2'],
    textura: TEXTURAS.poros,
  },
  capuzVermelho: {
    tons: ['#260a12', '#43121b', '#681d28', '#8c3039', '#b04e50'],
    textura: TEXTURAS.trama,
  },
  couroManchado: {
    tons: ['#1b1110', '#33201a', '#513526', '#744e35', '#99704c'],
    textura: TEXTURAS.veios,
    manchas: { tons: ['#1c090c', '#360e13', '#54161c', '#722228', '#8c3635'], quantidade: 0.22 },
  },

  /* ---------- Vulto ---------- */

  veu: {
    tons: ['#39426a', '#5d6c9b', '#8a9cc8', '#b8c8e6', '#e6eefb'],
    textura: TEXTURAS.trama,
  },
  vestidoDeNoiva: {
    tons: ['#2f3252', '#4f5680', '#7a83ad', '#a6afce', '#d6dcec'],
    textura: TEXTURAS.trama,
  },
  carneMorta: {
    tons: ['#241f2b', '#453c4a', '#706270', '#a08e94', '#cfbfb8'],
    textura: TEXTURAS.poros,
  },
  unhaPodre: {
    tons: ['#1c1210', '#3d2418', '#6b4024', '#9c6a38', '#c99a5a'],
    textura: TEXTURAS.veios,
  },
  florSeca: {
    tons: ['#2a171b', '#4b2529', '#6f3a3a', '#94594d', '#b98a6c'],
    textura: TEXTURAS.graos,
  },

  /* ---------- Incensário ---------- */

  mantoClaro: {
    tons: ['#3b2e28', '#665546', '#948069', '#bfab89', '#e5d6b3'],
    textura: TEXTURAS.trama,
  },
  queimado: {
    tons: ['#0e0a0a', '#1c1413', '#2e211e', '#46332c', '#65493b'],
    textura: TEXTURAS.graos,
  },
  cinza: {
    tons: ['#2a2828', '#474443', '#6b6764', '#96918b', '#c3beb5'],
    textura: TEXTURAS.graos,
  },
};
