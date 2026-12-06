import type { Item } from './items.ts';
import { unidadeConhecida } from './parse.ts';

/** De quanto em quanto o − e o + mudam: meio quilo, 100 gramas, uma unidade. */
export function passo(unidade: string | null) {
  if (unidade === 'kg' || unidade === 'L') return 0.5;
  if (unidade === 'g' || unidade === 'ml') return 100;
  return 1;
}

function arredondar(n: number, casas = 2) {
  const f = 10 ** casas;
  return Math.round(n * f) / f;
}

/**
 * O preço guardado é o da linha inteira: muda junto com a quantidade
 * (2 kg a R$ 12 virando 3 kg dá R$ 18). Sem as duas quantidades, mantém.
 */
export function escalarPreco(preco: number | null, antes: number | null, depois: number | null) {
  if (preco == null || !antes || !depois) return preco;
  return arredondar((preco * depois) / antes);
}

/** Um toque no − ou no +. null quando não muda (já está no mínimo). */
export function ajustar(
  item: Pick<Item, 'quantidade' | 'unidade' | 'preco'>,
  direcao: 1 | -1,
): { quantidade: number; preco: number | null } | null {
  const p = passo(item.unidade);
  if (item.quantidade == null) {
    if (direcao < 0) return null;
    return { quantidade: p >= 100 ? p : 1, preco: item.preco };
  }
  const nova = arredondar(item.quantidade + direcao * p, 3);
  if (nova <= 0) return null;
  return { quantidade: nova, preco: escalarPreco(item.preco, item.quantidade, nova) };
}

/** Quanto cada unidade vale na unidade base, pra trocar kg por g sem perder o preço. */
const BASE: Record<string, { base: string; fator: number }> = {
  kg: { base: 'g', fator: 1000 },
  g: { base: 'g', fator: 1 },
  L: { base: 'ml', fator: 1000 },
  ml: { base: 'ml', fator: 1 },
};

const MAXIMO = 999;

export type QuantidadeDigitada = { quantidade: number; unidade: string | null };

/**
 * Lê a quantidade que a pessoa digitou: "1,5", "1,5 kg", "800g", "2 litros".
 * Sem unidade, fica a que o item já tinha. Unidade que o app não conhece
 * ("cumbuca") entra como foi escrita. 1000 g vira 1 kg (e ml vira L).
 * null quando não dá pra entender ou passa do limite.
 */
export function lerQuantidadeDigitada(texto: string, unidadeAtual: string | null): QuantidadeDigitada | null {
  const partes = /^\s*(\d+(?:[.,]\d+)?)\s*([^\d\s][^\d]*)?$/.exec(texto);
  if (!partes) return null;
  let quantidade = Number(partes[1].replace(',', '.'));
  const escrita = partes[2]?.trim() ?? '';
  let unidade = escrita ? (unidadeConhecida(escrita) ?? escrita.toLowerCase().slice(0, 12)) : unidadeAtual;
  if (unidade === 'un') unidade = null;
  if (unidade === 'g' && quantidade >= 1000) [quantidade, unidade] = [quantidade / 1000, 'kg'];
  if (unidade === 'ml' && quantidade >= 1000) [quantidade, unidade] = [quantidade / 1000, 'L'];
  quantidade = arredondar(quantidade, 3);
  if (!(quantidade > 0) || quantidade > MAXIMO) return null;
  return { quantidade, unidade };
}

/**
 * Nova quantidade digitada, com o preço da linha acompanhando: na mesma
 * unidade ou trocando kg por g (L por ml), o preço é refeito; trocando por
 * uma unidade sem relação (un por kg), o preço fica como estava.
 */
export function definirQuantidade(
  item: Pick<Item, 'quantidade' | 'unidade' | 'preco'>,
  nova: QuantidadeDigitada,
): QuantidadeDigitada & { preco: number | null } {
  const antes = BASE[item.unidade ?? ''];
  const depois = BASE[nova.unidade ?? ''];
  let preco = item.preco;
  if (item.unidade === nova.unidade) {
    preco = escalarPreco(item.preco, item.quantidade, nova.quantidade);
  } else if (antes && depois && antes.base === depois.base && item.quantidade) {
    preco = escalarPreco(item.preco, item.quantidade * antes.fator, nova.quantidade * depois.fator);
  }
  return { ...nova, preco };
}
