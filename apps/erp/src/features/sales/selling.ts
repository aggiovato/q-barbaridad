import {
  available,
  cents,
  formatQty,
  qty,
  type Cents,
  type Qty,
  type SaleableProduct,
} from '@qb/domain';
import type { ProductRow } from '../../db/db.types';
import { LOW_STOCK } from './sales.constants';

/** What the counter charges: the offer when there is one, as the store shows it. */
export const sellingPrice = (product: ProductRow): Cents => product.offerPrice ?? product.price;

/**
 * A local product as the domain sells it. The assistant's device has no costs: their sales record
 * none here, and the server records the cost it has.
 */
export const saleable = (product: ProductRow): SaleableProduct => ({
  id: product.id,
  name: product.name,
  unit: product.unit,
  price: sellingPrice(product),
  averageCost: product.averageCost ?? cents(0),
  lifecycle: product.lifecycle,
  onHand: product.onHand,
  reserved: product.reserved,
});

/** How much of a product is free to sell (on hand less what online orders hold). */
export const availableOf = (product: ProductRow) => available(product.onHand, product.reserved);

/** A tile's stock note: none when there is plenty. */
export function stockNote(product: ProductRow): 'out' | 'low' | undefined {
  const left = availableOf(product);
  if (left <= 0) return 'out';
  return left < qty(LOW_STOCK) ? 'low' : undefined;
}

/** «Queda 1 u», «Quedan 3 u», «Quedan 1,5 lb»: how much is left, in agreement with the amount. */
export const leftText = (left: Qty, unit: ProductRow['unit']) =>
  `${left === qty(1000) ? 'Queda' : 'Quedan'} ${formatQty(left, unit)}`;

/** A tile's stock words: «Agotado», «Queda 1 u», or none when there is plenty. */
export function stockText(product: ProductRow): string | undefined {
  const note = stockNote(product);
  if (note === 'out') return 'Agotado';
  if (note === 'low') return leftText(qty(availableOf(product)), product.unit);
  return undefined;
}

/** Loose goods take a typed quantity; packs add one at a time. */
export const isLoose = (product: ProductRow) => product.unit !== 'u';

const fold = (text: string) =>
  text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase();

/**
 * The products a search finds, best first: every word must appear in the name or the SKU,
 * accents and case ignored («cafe» finds «Café molido»). Names that start with the search come
 * first, then the rest by name. Retired products are never offered.
 */
export function searchProducts(products: readonly ProductRow[], query: string): ProductRow[] {
  const words = fold(query).split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  const first = words[0] ?? '';
  return products
    .filter((product) => product.lifecycle !== 'retired')
    .map((product) => ({ product, name: fold(product.name), sku: fold(product.sku ?? '') }))
    .filter(({ name, sku }) => words.every((word) => name.includes(word) || sku.includes(word)))
    .sort(
      (a, b) =>
        Number(b.name.startsWith(first)) - Number(a.name.startsWith(first)) ||
        a.name.localeCompare(b.name, 'es'),
    )
    .map(({ product }) => product);
}

/** Suggested amounts a customer might hand over: the exact total, then the next round notes. */
export function changeSuggestions(total: Cents, notes: readonly Cents[]): Cents[] {
  const rounded = notes.map((note) => cents(Math.ceil(total / note) * note));
  return [...new Set([total, ...rounded])].filter((amount) => amount >= total).slice(0, 4);
}
