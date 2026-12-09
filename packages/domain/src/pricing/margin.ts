import { cents } from '../money/money';
import { DomainError } from '../errors';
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
 * Enforces the shop's minimum margin over the price. No minimum (0) allows any price, a loss
 * included (the ERP warns and asks to confirm); with one, a price that leaves less is refused.
 */
export function assertMinMargin(cost: Cents, price: Cents, minimum: BasisPoints): void {
  if (minimum <= 0) return;
  const { onPrice } = margin(cost, price);
  if (onPrice === undefined || onPrice < minimum) {
    throw new DomainError(
      'below_min_margin',
      `Margin ${onPrice ?? 'n/a'} bp is below the minimum ${minimum} bp`,
    );
  }
}

/** A cost or price edit is only a fact when it changes something: no change, no history entry. */
export const isPriceChange = (
  current: { cost: Cents; price: Cents },
  next: { cost: Cents; price: Cents },
) => current.cost !== next.cost || current.price !== next.price;
