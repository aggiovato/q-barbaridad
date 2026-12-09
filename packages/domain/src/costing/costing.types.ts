import type { Cents } from '../money/money.types';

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
