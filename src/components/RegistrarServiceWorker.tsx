'use client';

import { useEffect } from 'react';
import { ouvirInstalacao } from '@/lib/instalar.ts';

/** Registra o service worker (offline) só em produção, pra não atrapalhar o dev, e ouve o pedido de instalar. */
export function RegistrarServiceWorker() {
  useEffect(() => {
    // O pedido de instalar chega uma vez por visita, em qualquer página: começa a ouvir já.
    ouvirInstalacao();
    if (process.env.NODE_ENV !== 'production' || !('serviceWorker' in navigator)) return;
    // A versão na URL faz o navegador instalar o worker novo a cada deploy.
    const versao = encodeURIComponent(process.env.NEXT_PUBLIC_VERSAO || 'dev');
    navigator.serviceWorker.register(`/sw.js?v=${versao}`).catch(() => {});
  }, []);
  return null;
}
