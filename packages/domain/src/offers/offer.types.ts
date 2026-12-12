/** An offer takes a whole percent off the price, from 1 % to 90 %. */
export const OFFER_PERCENT_MIN = 1;
export const OFFER_PERCENT_MAX = 90;

/**
 * A product's offer as the shop sets it: on or off, and the percent it takes off. Switching it off
 * keeps the percent, so switching it back on is one tap.
 */
export interface Offer {
  active: boolean;
  /** Whole percent off the price; null when none was ever set. */
  percent: number | null;
}
