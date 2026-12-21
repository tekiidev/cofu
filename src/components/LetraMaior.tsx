'use client';

import { useEffect, useState } from 'react';
import { ATRIBUTO_LETRA as ATRIBUTO, lerLetraMaior, salvarLetraMaior } from '@/lib/letraMaior.ts';

/** Liga e desliga a letra maior. A escolha volta ao abrir pelo SCRIPT_LETRA do layout. */
export function LetraMaior() {
  const [ativa, setAtiva] = useState(false);
  useEffect(() => {
    setAtiva(document.documentElement.hasAttribute(ATRIBUTO) || lerLetraMaior());
  }, []);

  return (
    <button
      type="button"
      aria-pressed={ativa}
      onClick={() => {
        document.documentElement.toggleAttribute(ATRIBUTO, !ativa);
        salvarLetraMaior(!ativa);
        setAtiva(!ativa);
      }}
      className={`flex min-h-11 items-center justify-center gap-1.5 rounded-full px-2 text-base font-bold ring-2 ${
        ativa ? 'bg-babacu text-areia ring-babacu' : 'bg-white text-babacu ring-babacu/25'
      }`}
    >
      <span aria-hidden="true" className="text-xl">{ativa ? '✓' : 'A+'}</span>
      Letra maior
    </button>
  );
}
