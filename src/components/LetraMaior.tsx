'use client';

import { useEffect, useState } from 'react';
import { ATRIBUTO_LETRA as ATRIBUTO, lerLetraMaior, salvarLetraMaior } from '@/lib/letraMaior.ts';

/**
 * Liga e desliga a letra maior. A escolha volta ao abrir pelo SCRIPT_LETRA do layout.
 * Compacto, mostra só "A+" (o nome fica pro leitor de tela).
 */
export function LetraMaior({ compacto = false }: { compacto?: boolean }) {
  const [ativa, setAtiva] = useState(false);
  useEffect(() => {
    setAtiva(document.documentElement.hasAttribute(ATRIBUTO) || lerLetraMaior());
  }, []);

  return (
    <button
      type="button"
      aria-pressed={ativa}
      aria-label={compacto ? 'Letra maior' : undefined}
      onClick={() => {
        document.documentElement.toggleAttribute(ATRIBUTO, !ativa);
        salvarLetraMaior(!ativa);
        setAtiva(!ativa);
      }}
      className={`flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-full px-2 text-base font-bold ring-2 ${
        ativa ? 'bg-babacu text-areia ring-babacu' : 'bg-white/70 text-babacu ring-babacu/25'
      }`}
    >
      <span aria-hidden="true" className="text-xl">{ativa && !compacto ? '✓' : 'A+'}</span>
      {!compacto && 'Letra maior'}
    </button>
  );
}
