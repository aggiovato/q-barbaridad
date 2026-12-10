import { SLUG_MAX, SLUG_PATTERN } from './slug.types';

/**
 * A URL-safe name for the store's links: «Café molido 250 g» → `cafe-molido-250-g`. Lowercase
 * ASCII letters and digits joined by single hyphens, accents dropped; `fallback` when nothing is
 * left. Kept short, since it ends up in links shared over WhatsApp.
 */
export function slugify(text: string, fallback = 'producto'): string {
  const slug = text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, SLUG_MAX)
    .replace(/-+$/, '');
  return slug || fallback;
}

/** The first of `base`, `base-2`, `base-3`… that is not taken. */
export function freeSlug(base: string, taken: ReadonlySet<string>): string {
  if (!taken.has(base)) return base;
  let n = 2;
  while (taken.has(`${base}-${n}`)) n += 1;
  return `${base}-${n}`;
}

/** Whether a slug someone typed is one the store can use as is. */
export const isSlug = (text: string) => text.length <= SLUG_MAX && SLUG_PATTERN.test(text);
