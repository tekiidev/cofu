'use client';

import { useEffect, useState } from 'react';
import { lerLetraMaior, salvarLetraMaior } from '@/lib/letraMaior.ts';

const ATRIBUTO = 'data-letra-maior';

/** Restaura a preferência mesmo nas telas que não mostram o botão. */
export function PreferenciaDeLetra() {
  useEffect(() => {
    if (lerLetraMaior()) document.documentElement.toggleAttribute(ATRIBUTO, true);
  }, []);
  return null;
}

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
      className={`flex min-h-11 items-center justify-center gap-2 rounded-full px-3 text-base font-bold ring-2 ${
        ativa ? 'bg-babacu text-areia ring-babacu' : 'bg-white text-babacu ring-babacu/25'
      }`}
    >
      <span aria-hidden="true" className="text-xl">{ativa ? '✓' : 'A+'}</span>
      Letra maior
    </button>
  );
}
