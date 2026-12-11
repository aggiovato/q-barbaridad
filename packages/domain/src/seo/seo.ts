import { formatMoney } from '../money/money';
import { SEO_DESCRIPTION_MAX, type SeoSource } from './seo.types';

/**
 * A product page's title and description for search engines, written from the product itself so
 * they never go stale or need a second set of fields: the name and the shop for the title, the
 * product's description (cut at a word) or, without one, a sentence with its price.
 */

/** «Arroz · Q'Barbaridad». */
export const seoTitle = ({ name, shopName }: Pick<SeoSource, 'name' | 'shopName'>) =>
  `${name.trim()} · ${shopName}`;

/** Cuts text at the last whole word that fits, marking the cut with an ellipsis. */
function clip(text: string, max: number): string {
  if (text.length <= max) return text;
  const cut = text.slice(0, max - 1);
  const space = cut.lastIndexOf(' ');
  return `${(space > max / 2 ? cut.slice(0, space) : cut).replace(/[\s,.;:]+$/, '')}…`;
}

export function seoDescription({ name, description, price, shopName }: SeoSource): string {
  const own = description?.replace(/\s+/g, ' ').trim();
  if (own) return clip(own, SEO_DESCRIPTION_MAX);
  return clip(
    `${name.trim()} a ${formatMoney(price, { compact: true })} en ${shopName}. Resérvalo en línea y recógelo en la tienda.`,
    SEO_DESCRIPTION_MAX,
  );
}
