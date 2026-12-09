import { DomainError } from '../errors';
import type { Qty } from '../quantity/quantity';
import { qty } from '../quantity/quantity';

/**
 * Stock changes only through facts. Movements are signed deltas with a reason; counts are what
 * someone found on the shelf at a moment. A product's stock is its latest count plus every
 * movement after it (or every movement, before the first count). The stored figure is a
 * projection of that rule.
 *
 * Counts are absolute and timed, never a delta worked out on arrival. Devices sync late and in any
 * order, so a delta computed when the count reaches the server would undo a sale another device
 * pushed in between. A movement at or before the count's moment was on the shelf, or already gone,
 * when it was counted, so the count includes it.
 */
export const STOCK_REASONS = [
  'opening', // stock a product starts with
  'purchase', // goods received
  'sale', // sold at the counter or picked up
  'sale_void', // a voided sale puts its goods back
  'waste', // spoiled, broken, lost
  'return', // a customer brings goods back
] as const;
export type StockReason = (typeof STOCK_REASONS)[number];

export interface StockDelta {
  productId: string;
  delta: Qty;
  reason: StockReason;
  refId?: string;
  note?: string;
}

export interface StockCount {
  productId: string;
  counted: Qty;
  /** When it was counted, on the device's clock (ms since the epoch). */
  at: number;
  note?: string;
}

type Timed = { delta: Qty; at: number };

/** The stock after the given facts: the latest count plus every movement after it. */
export function stockOnHand(
  movements: readonly Timed[],
  counts: readonly Pick<StockCount, 'counted' | 'at'>[] = [],
): Qty {
  const last = counts.reduce<Pick<StockCount, 'counted' | 'at'> | undefined>(
    (latest, count) => (!latest || count.at > latest.at ? count : latest),
    undefined,
  );
  const since = movements.filter((movement) => !last || movement.at > last.at);
  return qty(since.reduce((sum, movement) => sum + movement.delta, last?.counted ?? 0));
}

/**
 * What a count found missing (negative) or over (positive): the counted figure against what the
 * facts said at that moment. Read for reports; it changes nothing.
 */
export function countDifference(
  movements: readonly Timed[],
  counts: readonly Pick<StockCount, 'counted' | 'at'>[],
  count: Pick<StockCount, 'counted' | 'at'>,
): Qty {
  const before = stockOnHand(
    movements.filter((movement) => movement.at <= count.at),
    counts.filter((other) => other.at < count.at),
  );
  return qty(count.counted - before);
}

export function recount(productId: string, counted: Qty, at: number, note?: string): StockCount {
  if (counted < 0)
    throw new DomainError('invalid_quantity', `A count cannot be negative: ${counted}`);
  const why = note?.trim();
  return { productId, counted, at, ...(why && { note: why }) };
}

/** Goods written off: always a positive amount, recorded as a negative delta, with a reason. */
export function writeOff(productId: string, amount: Qty, note: string): StockDelta {
  if (amount <= 0) throw new DomainError('invalid_quantity', `Waste must be positive: ${amount}`);
  if (!note.trim()) throw new DomainError('reason_required', 'Waste needs a reason');
  return { productId, delta: qty(-amount), reason: 'waste', note: note.trim() };
}
