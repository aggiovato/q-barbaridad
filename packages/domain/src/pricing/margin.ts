import { cents } from '../money/money';
import type { Cents } from '../money/money.types';
import type { BasisPoints, Margin } from './margin.types';

export const basisPoints = (value: number): BasisPoints => Math.round(value) as BasisPoints;

/**
 * The margin a price leaves over a cost. The ERP shows and checks it against the product's last
 * purchase cost (the owner prices from what the goods cost now); profit reports use the average
 * cost the sales recorded instead.
 */
export function margin(cost: Cents, price: Cents): Margin {
  const unit = cents(price - cost);
  return {
    unit,
    onPrice: price === 0 ? undefined : basisPoints((unit * 10_000) / price),
    onCost: cost === 0 ? undefined : basisPoints((unit * 10_000) / cost),
    belowCost: price < cost,
  };
}

/**
 * Whether a price leaves less than the shop's minimum margin. The minimum is advice, not a law:
 * the ERP warns and asks the owner to confirm (a clearance offer may well go under it, or under
 * the cost), and the server accepts what was confirmed. No minimum (0) never warns.
 */
export function isBelowMinMargin(cost: Cents, price: Cents, minimum: BasisPoints): boolean {
  if (minimum <= 0) return false;
  const { onPrice } = margin(cost, price);
  return onPrice === undefined || onPrice < minimum;
}

/** A cost or price edit is only a fact when it changes something: no change, no history entry. */
export const isPriceChange = (
  current: { cost: Cents; price: Cents },
  next: { cost: Cents; price: Cents },
) => current.cost !== next.cost || current.price !== next.price;
