import type { Cents } from '../money/money.types';

/** About what search engines show of a description before cutting it. */
export const SEO_DESCRIPTION_MAX = 155;

/** What a product's search snippet is written from: the same fields the shop edits. */
export interface SeoSource {
  name: string;
  description: string | null;
  /** What the customer pays now: the offer while one runs. */
  price: Cents;
  shopName: string;
}
