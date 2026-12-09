import type { Cents } from '../money/money';
import { cents } from '../money/money';
import type { Qty } from '../quantity/quantity';

/**
 * A product's cost after receiving a purchase. Two figures with two jobs:
 * - `last`: what the latest purchase cost per unit; the owner prices from it.
 * - `average`: the weighted average of what the goods on hand cost; sales record it, so profit
 *   reports stay true when the same product is bought at different prices.
 */
export interface ProductCost {
  average: Cents;
  last: Cents;
}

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
