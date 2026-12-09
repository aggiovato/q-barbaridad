import { cents } from '../money/money';
import type { Cents } from '../money/money.types';
import type { Qty } from '../quantity/quantity.types';
import type { ProductCost } from './costing.types';

/**
 * Weighted average after adding `received` units at `unitCost` to `onHand` units at `average`,
 * rounded to the cent. Stock at or below zero (sold out, or oversold offline) carries no cost
 * to average with, so the purchase cost becomes the average.
 */
export function receiveAtCost(
  current: ProductCost,
  onHand: Qty,
  received: Qty,
  unitCost: Cents,
): ProductCost {
  if (onHand <= 0) return { average: unitCost, last: unitCost };
  const total = current.average * onHand + unitCost * received;
  return { average: cents(Math.round(total / (onHand + received))), last: unitCost };
}
