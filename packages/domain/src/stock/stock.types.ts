import type { Qty } from '../quantity/quantity.types';

/** Why stock moved. A recount is not a movement: it is a `StockCount`. */
export const STOCK_REASONS = [
  'opening', // stock a product starts with
  'purchase', // goods received
  'sale', // sold at the counter or picked up
  'sale_void', // a voided sale puts its goods back
  'waste', // spoiled, broken, lost
  'return', // a customer brings goods back
] as const;

export type StockReason = (typeof STOCK_REASONS)[number];

/** A signed change of stock: positive in, negative out. */
export interface StockDelta {
  productId: string;
  delta: Qty;
  reason: StockReason;
  refId?: string;
  note?: string;
}

/** What someone found on the shelf at a moment. */
export interface StockCount {
  productId: string;
  counted: Qty;
  /** When it was counted, on the device's clock (ms since the epoch). */
  at: number;
  note?: string;
}
