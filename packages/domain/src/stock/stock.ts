import { DomainError } from '../errors';
import type { Qty } from '../quantity/quantity';
import { qty } from '../quantity/quantity';

/**
 * Stock changes only through movements, each a signed delta with its reason. The stock of a
 * product is the sum of its deltas; the stored figure is a projection of that sum. Movements add
 * up whatever order they arrive in, which is what lets two devices sync without conflicts.
 */
export type StockReason =
  | 'opening' // stock a product starts with
  | 'purchase' // goods received
  | 'sale' // sold at the counter or picked up
  | 'sale_void' // a voided sale puts its goods back
  | 'count' // a recount sets the real figure
  | 'waste' // spoiled, broken, lost
  | 'return'; // a customer brings goods back

export interface StockDelta {
  productId: string;
  delta: Qty;
  reason: StockReason;
  refId?: string;
  note?: string;
}

export const stockOnHand = (movements: readonly Pick<StockDelta, 'delta'>[]): Qty =>
  qty(movements.reduce((sum, movement) => sum + movement.delta, 0));

/**
 * A recount: the movement that takes the computed stock to what was counted, or undefined when
 * they already agree (no change, no fact).
 */
export function countTo(productId: string, computed: Qty, counted: Qty): StockDelta | undefined {
  if (counted < 0)
    throw new DomainError('invalid_quantity', `A count cannot be negative: ${counted}`);
  if (counted === computed) return undefined;
  return { productId, delta: qty(counted - computed), reason: 'count' };
}

/** Goods written off: always a positive amount, recorded as a negative delta, with a reason. */
export function writeOff(productId: string, amount: Qty, note: string): StockDelta {
  if (amount <= 0) throw new DomainError('invalid_quantity', `Waste must be positive: ${amount}`);
  if (!note.trim()) throw new DomainError('reason_required', 'Waste needs a reason');
  return { productId, delta: qty(-amount), reason: 'waste', note: note.trim() };
}
