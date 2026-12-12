import { available, formatQty, qty, units, type Qty } from '@qb/domain';
import type { ProductRow } from '../db/db.types';

/** Below this many units available a product counts as running low (thousandths of the unit). */
const LOW_STOCK = 5_000;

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
  `${left === units(1) ? 'Queda' : 'Quedan'} ${formatQty(left, unit)}`;

/** A tile's stock words: «Agotado», «Queda 1 u», or none when there is plenty. */
export function stockText(product: ProductRow): string | undefined {
  const note = stockNote(product);
  if (note === 'out') return 'Agotado';
  if (note === 'low') return leftText(qty(availableOf(product)), product.unit);
  return undefined;
}

/** What can still be sold, in words when it is short («Quedan 3 u», «Agotado»), else the figure. */
export const availableText = (product: ProductRow) =>
  stockText(product) ?? formatQty(qty(availableOf(product)), product.unit);

/** Why a product says «Recontar»: its stock fell below zero. */
export const RECOUNT_TEXT = 'Se vendió más de lo registrado: cuenta lo que hay en el estante.';
