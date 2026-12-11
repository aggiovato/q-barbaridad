import { available, formatQty, qty, type Qty } from '@qb/domain';
import type { ProductRow } from '../db/db.types';

/** Below this many units available a product counts as running low (thousandths of the unit). */
export const LOW_STOCK = 5_000;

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
