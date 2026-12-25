'use client';

import { useEffect, useId, useState, useSyncExternalStore } from 'react';
import { IconeCompartilhar, IconeFechar, IconeInstalar } from './Icones.tsx';
import {
  conviteFechado,
  daPraInstalar,
  fecharConvite,
  lerInstalacao,
  lerInstalacaoNoServidor,
  linkProChrome,
  ouvirMudancas,
  pedirInstalacao,
  type EstadoDaInstalacao,
} from '../lib/instalar.ts';

const useInstalacao = () => useSyncExternalStore(ouvirMudancas, lerInstalacao, lerInstalacaoNoServidor);

/** O caminho no menu, pra quando o navegador não abre a janela de instalar sozinho. */
function Passos({ plataforma, dentroDeApp }: EstadoDaInstalacao) {
  if (dentroDeApp && plataforma === 'android') {
    return (
      <div className="flex flex-col gap-2">
        <p>Pra instalar, abra o Cofu no Chrome e toque em “Instalar o app” de novo.</p>
        <a href={linkProChrome(location.href)} className="inline-flex min-h-11 items-center justify-center rounded-2xl bg-palha px-4 font-bold text-noite">
          Abrir no Chrome
        </a>
      </div>
    );
  }
  if (dentroDeApp) {
    return (
      <ol className="flex flex-col gap-1.5">
        <li>1. Toque nos três pontinhos e escolha “Abrir no navegador”.</li>
        <li>2. Lá, toque em “Instalar o app” de novo.</li>
      </ol>
    );
  }
  if (plataforma === 'iphone') {
    return (
      <ol className="flex flex-col gap-1.5">
        <li>
          1. Toque em Compartilhar <IconeCompartilhar className="inline h-5 w-5 align-text-bottom text-babacu" />. Nos iPhones mais novos, ele fica nos três pontinhos.
        </li>
        <li>2. Escolha “Adicionar à Tela de Início”.</li>
        <li>3. Toque em “Adicionar”.</li>
      </ol>
    );
  }
  if (plataforma === 'mac-safari') return <p>No menu Arquivo do Safari, escolha “Adicionar ao Dock”.</p>;
  if (plataforma === 'android') return <p>Nos três pontinhos do navegador, toque em “Instalar app” ou “Adicionar à tela inicial”.</p>;
  return <p>No menu do navegador, escolha “Instalar app” ou “Adicionar à tela inicial”.</p>;
}

type Props = {
  className?: string;
  /** Classes a mais pro botão (o jeito de apertar e o alinhamento de cada tela). */
  classeDoBotao?: string;
  /** Instalou pela janela do navegador. */
  onInstalado?: () => void;
};
type PropsDoBotao = Props & {
  /** Sem a nota de embaixo dos passos (quem chama já explica o que é o app). */
  semNota?: boolean;
};

/**
 * "Instalar o app". Onde o navegador deixa (Chrome, Edge, Samsung Internet), um toque
 * abre a janela de instalar; no iPhone, no Safari e dentro do Instagram ou do Facebook,
 * mostra o caminho. Aberto já como app, o botão some.
 */
export function BotaoInstalar({ className = '', classeDoBotao = '', onInstalado, semNota = false }: PropsDoBotao) {
  const instalacao = useInstalacao();
  const [explicando, setExplicando] = useState(false);
  const id = useId();
  if (instalacao.instalado) return null;
  const direto = instalacao.podePedir && !instalacao.dentroDeApp;

  async function instalar() {
    if (direto) {
      if (await pedirInstalacao()) onInstalado?.();
      return;
    }
    setExplicando((aberto) => !aberto);
  }

  return (
    <div className={`flex flex-col gap-2 ${className}`}>
      <button
        type="button"
        onClick={instalar}
        aria-expanded={direto ? undefined : explicando}
        aria-controls={direto ? undefined : id}
        className={`inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-white/70 px-5 text-base font-bold text-noite ring-2 ring-palha ${classeDoBotao}`}
      >
        <IconeInstalar className="h-5 w-5 text-babacu" />
        Instalar o app
      </button>
      {explicando && !direto && (
        <div id={id} className="rounded-2xl bg-white/80 px-4 py-3 text-base text-noite ring-1 ring-babacu/15">
          <Passos {...instalacao} />
          {!semNota && <p className="mt-1.5 text-sm text-babacu">O Cofu fica na sua tela como um app, e a lista abre mesmo sem internet.</p>}
        </div>
      )}
    </div>
  );
}

/**
 * Convite na tela inicial do app: só no celular (ou onde o navegador deixa instalar),
 * fora do app instalado. Fechado no X, volta depois de um tempo.
 */
export function ConviteInstalar({ className = '', classeDoBotao = '', onInstalado }: Props) {
  const instalacao = useInstalacao();
  // Começa fechado: o que a pessoa fechou só se sabe no aparelho, depois de montar.
  const [fechado, setFechado] = useState(true);
  useEffect(() => setFechado(conviteFechado()), []);
  if (fechado || !daPraInstalar(instalacao)) return null;

  return (
    <section aria-labelledby="titulo-convite-instalar" className={`relative flex flex-col gap-2 rounded-3xl bg-white/60 p-4 pr-12 ring-1 ring-babacu/15 backdrop-blur-md ${className}`}>
      <h2 id="titulo-convite-instalar" className="font-titulo text-lg text-babacu">
        Coloque o Cofu na tela inicial
      </h2>
      <p className="text-base text-noite">Abre num toque, como um app, e a lista funciona sem internet.</p>
      <BotaoInstalar classeDoBotao={`self-start ${classeDoBotao}`} onInstalado={onInstalado} semNota />
      <button
        type="button"
        onClick={() => {
          fecharConvite();
          setFechado(true);
        }}
        aria-label="Fechar convite"
        className="absolute right-2 top-2 flex h-11 w-11 items-center justify-center rounded-full text-babacu"
      >
        <IconeFechar />
      </button>
    </section>
  );
}
