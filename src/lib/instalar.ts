/**
 * Instalar o Cofu na tela inicial (PWA). No Chrome, no Edge e no Samsung Internet o
 * navegador entrega um pedido pronto (`beforeinstallprompt`): guardamos ele pra abrir no
 * toque do botão. No iPhone e no Safari não existe esse pedido, e dentro do Instagram ou
 * do Facebook não dá pra instalar: o botão mostra o caminho.
 */

type PedidoDeInstalar = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }> };

/** De onde a pessoa está vindo, pra explicar o caminho certo quando não dá pra pedir direto. */
export type Plataforma = 'iphone' | 'android' | 'mac-safari' | 'outro';

export type EstadoDaInstalacao = {
  /** Já está aberto como app (ou acabou de instalar): o botão some. */
  instalado: boolean;
  /** O navegador entregou o pedido: um toque abre a janela de instalar. */
  podePedir: boolean;
  plataforma: Plataforma;
  /** Aberto dentro do Instagram, Facebook, TikTok…: precisa ir pro navegador antes. */
  dentroDeApp: boolean;
};

const NO_SERVIDOR: EstadoDaInstalacao = { instalado: false, podePedir: false, plataforma: 'outro', dentroDeApp: false };

let pedido: PedidoDeInstalar | null = null;
let estado = NO_SERVIDOR;
let comecou = false;
const ouvintes = new Set<() => void>();

function mudar(novo: Partial<EstadoDaInstalacao>) {
  estado = { ...estado, ...novo };
  for (const ouvinte of ouvintes) ouvinte();
}

export function plataformaDe(agente: string, toque: number): Plataforma {
  // O iPad se apresenta como Mac: o que entrega é a tela de toque.
  if (/iPhone|iPad|iPod/.test(agente) || (/Macintosh/.test(agente) && toque > 1)) return 'iphone';
  if (/Android/.test(agente)) return 'android';
  if (/Macintosh/.test(agente) && /Safari\//.test(agente) && !/Chrome|Chromium|Edg|Firefox|OPR/.test(agente)) return 'mac-safari';
  return 'outro';
}

/** Navegador de dentro de rede social: não instala app nem mostra o pedido. */
export const estaDentroDeApp = (agente: string) => /Instagram|FBAN|FBAV|FB_IAB|FBIOS|Line\/|TikTok|musical_ly|Bytedance|LinkedInApp|Snapchat|Pinterest/i.test(agente);

/** No Android, abre a mesma página no Chrome (saindo do navegador do Instagram, por exemplo). */
export function linkProChrome(endereco: string) {
  const url = new URL(endereco);
  return `intent://${url.host}${url.pathname}${url.search}#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url=${encodeURIComponent(endereco)};end`;
}

/** Começa a ouvir o navegador. Roda no layout de tudo, cedo: o pedido chega uma vez só por visita. */
export function ouvirInstalacao() {
  if (comecou || typeof window === 'undefined') return;
  comecou = true;
  estado = {
    instalado: matchMedia('(display-mode: standalone)').matches || (navigator as Navigator & { standalone?: boolean }).standalone === true,
    podePedir: false,
    plataforma: plataformaDe(navigator.userAgent, navigator.maxTouchPoints),
    dentroDeApp: estaDentroDeApp(navigator.userAgent),
  };
  window.addEventListener('beforeinstallprompt', (evento) => {
    // Sem a faixa automática do Chrome no celular: quem instala é o nosso botão.
    evento.preventDefault();
    pedido = evento as PedidoDeInstalar;
    mudar({ podePedir: true });
  });
  window.addEventListener('appinstalled', () => {
    pedido = null;
    mudar({ instalado: true, podePedir: false });
  });
}

export function lerInstalacao() {
  return estado;
}
export const lerInstalacaoNoServidor = () => NO_SERVIDOR;

export function ouvirMudancas(ouvinte: () => void) {
  ouvirInstalacao();
  ouvintes.add(ouvinte);
  return () => {
    ouvintes.delete(ouvinte);
  };
}

/** Abre a janela de instalar do navegador. Devolve `false` se não deu (aí o botão explica o caminho). */
export async function pedirInstalacao(): Promise<boolean> {
  const atual = pedido;
  if (!atual) return false;
  // O pedido só abre uma vez.
  pedido = null;
  mudar({ podePedir: false });
  try {
    await atual.prompt();
    const { outcome } = await atual.userChoice;
    return outcome === 'accepted';
  } catch {
    return false;
  }
}

/** Dá pra instalar daqui (direto, ou seguindo o caminho no menu do celular). */
export const daPraInstalar = ({ instalado, podePedir, plataforma, dentroDeApp }: EstadoDaInstalacao) =>
  !instalado && (podePedir || dentroDeApp || plataforma === 'iphone' || plataforma === 'android');

/** O convite na tela inicial do app, fechado no X, volta depois de 30 dias. */
const CHAVE_DO_CONVITE = 'cofu-convite-instalar';
export const DIAS_SEM_CONVITE = 30;

export function conviteFechado(agora = Date.now()) {
  try {
    const em = Number(localStorage.getItem(CHAVE_DO_CONVITE));
    return em > 0 && agora - em < DIAS_SEM_CONVITE * 86_400_000;
  } catch {
    return false;
  }
}

export function fecharConvite(agora = Date.now()) {
  try {
    localStorage.setItem(CHAVE_DO_CONVITE, String(agora));
  } catch {
    // Sem armazenamento (aba anônima cheia): o convite só volta na próxima visita.
  }
}
