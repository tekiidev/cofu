'use client';

import { useRef, useState, type FocusEvent, type FormEvent, type KeyboardEvent } from 'react';
import { ajustar, lerQuantidadeDigitada, type QuantidadeDigitada } from '@/lib/quantidade.ts';
import { IconeMais, IconeMenos } from '@/components/Icones.tsx';
import { rotuloQuantidade, type Item } from '@/lib/items.ts';

type Props = {
  item: Item;
  onMudar: (item: Item, direcao: 1 | -1) => void;
  /** Quantidade digitada ("1,5 kg", "800 g"), já conferida. */
  onDefinir: (item: Item, quantidade: QuantidadeDigitada) => void;
  className?: string;
};

/** Unidades na lista ao digitar; a do item entra junto se for outra (dz, maço...). */
const UNIDADES = ['un', 'kg', 'g', 'L', 'ml'];

/**
 * − e + da quantidade, com alvos de toque de 44 px. Tocar no número abre o
 * número (teclado numérico) e a unidade lado a lado, pra digitar o valor
 * exato: bom pra coisa no peso ("1,2 kg", "800 g"). O preço estimado acompanha.
 * Confirma no Enter ou ao sair dos campos; Esc cancela.
 */
export function AjusteQuantidade({ item, onMudar, onDefinir, className = '' }: Props) {
  const [editando, setEditando] = useState(false);
  // Esc fecha o campo, e o navegador pode avisar "saiu do campo" logo depois: não salva.
  const cancelado = useRef(false);
  const qtd = rotuloQuantidade(item);

  function abrir() {
    cancelado.current = false;
    setEditando(true);
  }

  function cancelar(e: KeyboardEvent) {
    if (e.key !== 'Escape') return;
    cancelado.current = true;
    setEditando(false);
  }

  function confirmar(form: HTMLFormElement) {
    if (cancelado.current) return;
    const dados = new FormData(form);
    const unidade = String(dados.get('unidade'));
    const nova = lerQuantidadeDigitada(String(dados.get('numero')), unidade === 'un' ? null : unidade);
    if (nova) onDefinir(item, nova);
    setEditando(false);
  }

  function enviar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    confirmar(e.currentTarget);
  }

  // Passar do número pra unidade não confirma; sair dos dois, sim.
  function sair(e: FocusEvent<HTMLFormElement>) {
    if (!e.currentTarget.contains(e.relatedTarget)) confirmar(e.currentTarget);
  }

  if (editando) {
    const unidades = item.unidade && !UNIDADES.includes(item.unidade) ? [...UNIDADES, item.unidade] : UNIDADES;
    return (
      <form onSubmit={enviar} onBlur={sair} aria-label={`Quantidade de ${item.nome}`} className={`flex items-center gap-1 ${className}`}>
        <input
          name="numero"
          autoFocus
          defaultValue={item.quantidade != null ? String(item.quantidade).replace('.', ',') : ''}
          onFocus={(e) => e.target.select()}
          onKeyDown={cancelar}
          inputMode="decimal"
          enterKeyHint="done"
          placeholder="0"
          aria-label={`Quanto de ${item.nome}`}
          className="h-11 w-16 min-w-0 rounded-xl border-2 border-folha bg-white px-2 text-center text-base font-bold text-noite"
        />
        <select
          name="unidade"
          defaultValue={item.unidade ?? 'un'}
          onKeyDown={cancelar}
          aria-label={`Unidade de ${item.nome}`}
          className="h-11 rounded-xl border-2 border-babacu/25 bg-white px-1 text-base text-noite"
        >
          {unidades.map((u) => (
            <option key={u} value={u}>
              {u}
            </option>
          ))}
        </select>
      </form>
    );
  }

  return (
    <div role="group" aria-label={`Quantidade de ${item.nome}`} className={`flex items-center gap-1 ${className}`}>
      <button
        type="button"
        disabled={!ajustar(item, -1)}
        onClick={() => onMudar(item, -1)}
        aria-label={`Menos ${item.nome}`}
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-areia-escura text-babacu disabled:opacity-40"
      >
        <IconeMenos />
      </button>
      <button
        type="button"
        onClick={abrir}
        aria-label={`Quantidade de ${item.nome}: ${qtd || 'sem quantidade'}. Toque pra digitar`}
        className="h-11 min-w-14 rounded-xl px-1.5 text-center text-base font-bold text-noite underline decoration-babacu/30 decoration-dotted underline-offset-4"
      >
        <span aria-live="polite">{qtd || 'quanto?'}</span>
      </button>
      <button
        type="button"
        onClick={() => onMudar(item, 1)}
        aria-label={`Mais ${item.nome}`}
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-areia-escura text-babacu"
      >
        <IconeMais />
      </button>
    </div>
  );
}
