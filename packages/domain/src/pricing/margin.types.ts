import type { Cents } from '../money/money.types';

/** Percentages as integer basis points: 1 % = 100, 37,5 % = 3750. Never compared as floats. */
export type BasisPoints = number & { readonly __brand: 'BasisPoints' };

export interface Margin {
  /** Price minus cost, per unit; negative is a loss. */
  unit: Cents;
  /** Margin over the sale price; undefined when the price is 0. */
  onPrice: BasisPoints | undefined;
  /** Markup over the cost; undefined when the cost is 0 (all profit). */
  onCost: BasisPoints | undefined;
  belowCost: boolean;
}
