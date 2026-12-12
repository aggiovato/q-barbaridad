import { cents, type Cents, type SaleableProduct } from '@qb/domain';
import type { ProductRow } from '../../db/db.types';
import { queryWords, searchText, sellingPrice } from '../../lib/product';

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

/** Loose goods take a typed quantity; packs add one at a time. */
export const isLoose = (product: ProductRow) => product.unit !== 'u';

/**
 * The products a search finds, best first: every word must appear in the name or the codes
 * (`searchText`), accents and case ignored («cafe» finds «Café molido»). Names that start with
 * the search come first, then the rest by name. Retired products are never offered.
 */
export function searchProducts(products: readonly ProductRow[], query: string): ProductRow[] {
  const words = queryWords(query);
  if (words.length === 0) return [];
  const first = words[0] ?? '';
  return products
    .filter((product) => product.lifecycle !== 'retired')
    .map((product) => ({ product, ...searchText(product) }))
    .filter(({ name, code }) => words.every((word) => name.includes(word) || code.includes(word)))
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
