import { DomainError } from '../errors';
import { cents } from '../money/money';
import type { Cents } from '../money/money.types';
import { OFFER_PERCENT_MAX, OFFER_PERCENT_MIN, type Offer } from './offer.types';

export const isOfferPercent = (percent: number) =>
  Number.isInteger(percent) && percent >= OFFER_PERCENT_MIN && percent <= OFFER_PERCENT_MAX;

/**
 * The price an offer leaves: the price less its percent, rounded to the nearest whole peso, as
 * shelf prices are written (10 % off 135 CUP is 121,50, so 122 CUP). Computed from the price, so
 * a new price carries the same offer.
 */
export function offerPriceFor(price: Cents, percent: number): Cents {
  if (!isOfferPercent(percent)) {
    throw new DomainError('invalid_amount', `An offer takes 1-90 % off, not ${percent}`);
  }
  const pesos = (price * (100 - percent)) / 100 / 100;
  return cents(Math.round(pesos) * 100);
}

/** What the customer is charged off the list price now: the offer's price while it is on. */
export const activeOfferPrice = (price: Cents, offer: Offer): Cents | null =>
  offer.active && offer.percent !== null ? offerPriceFor(price, offer.percent) : null;

/**
 * The offer an older offer price stands for, as a whole percent (for prices set before offers
 * were percents). None when it is not below the price.
 */
export function percentOf(price: Cents, offerPrice: Cents): number | null {
  if (price <= 0 || offerPrice >= price) return null;
  const percent = Math.round((1 - offerPrice / price) * 100);
  return Math.min(OFFER_PERCENT_MAX, Math.max(OFFER_PERCENT_MIN, percent));
}
