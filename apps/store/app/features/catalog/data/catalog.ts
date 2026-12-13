import type { StoreCatalog, StoreProduct } from '@qb/contracts';
import { discountPercent, QTY_SCALE, type Cents, type SaleUnit } from '@qb/domain';
import { productArt, type ArtKey } from '@qb/ui/components';

/**
 * The shop's catalogue as the store shows it, read from the API (the ERP is where it is edited).
 * Loaders fetch it with `loadCatalog` / `loadProductPage` (`catalog.server.ts`, so the contracts'
 * checks never reach the browser); everything here is pure and takes the catalogue it works on.
 */

export interface Category {
  slug: string;
  name: string;
  blurb: string;
  /** One product, legible at icon size (the category menu). */
  art: ArtKey;
  /** A group of three products (the home tiles). */
  tile: ArtKey;
}

export interface Product {
  slug: string;
  name: string;
  /** How it is sold, when that says something: «por lb»; empty for packs (the name says it). */
  unit: string;
  /** The category's slug; empty when it has none. */
  category: string;
  price: Cents;
  /** Price before an offer; present only on offers. */
  listPrice?: Cents;
  /** How many can be ordered: what is left when little is, `PLENTY` otherwise, 0 when none. */
  stock: number;
  art: ArtKey;
  /** Its photo, when it has one: shown instead of the illustration. */
  photo?: { src: string; srcSet: string };
  popular?: boolean;
  /** Its place among the best sellers, 1 first; absent outside them. */
  rank?: number;
  description: string;
}

export interface Catalog {
  categories: Category[];
  products: Product[];
}

/** At or below this many units a product says how many are left. */
export const LOW_STOCK = 6;

/**
 * What a basket may hold of a product the API says there is plenty of (it never says how much).
 * The shop confirms every order anyway; this only keeps a stray tap from asking for hundreds.
 */
export const PLENTY = 99;

/**
 * How each category is introduced: a line and its art. The categories themselves come from the
 * ERP; one added there gets its own art from the gallery's category key, or the generic bag.
 */
const LOOK: Record<string, { blurb: string; art: ArtKey }> = {
  alimentos: { blurb: 'Granos, aceite, café', art: 'rice' },
  hogar: { blurb: 'Limpieza y cocina', art: 'detergent' },
  aseo: { blurb: 'Jabón y cuidado', art: 'soap' },
  papeleria: { blurb: 'Escuela y oficina', art: 'notebook' },
  mas: { blurb: 'Pilas, velas y más', art: 'batteries' },
};

const UNIT_LABEL: Record<SaleUnit, string> = { u: '', lb: 'por lb', kg: 'por kg', l: 'por l' };

export function toProduct(product: StoreProduct): Product {
  const stock = !product.available
    ? 0
    : product.left === null
      ? PLENTY
      : Math.max(1, Math.floor(product.left / QTY_SCALE));
  return {
    slug: product.slug,
    name: product.name,
    unit: UNIT_LABEL[product.unit],
    category: product.category?.slug ?? '',
    price: product.price,
    ...(product.listPrice !== null && { listPrice: product.listPrice }),
    stock,
    art: productArt(product.artKey, product.category?.slug),
    ...(product.imageUrl !== null && {
      photo: { src: product.imageUrl, srcSet: product.imageSrcSet ?? '' },
    }),
    popular: product.popular,
    ...(product.rank !== null && { rank: product.rank }),
    description: product.description ?? '',
  };
}

export function toCatalog({ categories, products }: StoreCatalog): Catalog {
  return {
    categories: categories.map(({ slug, name }) => {
      const tile = productArt(null, slug);
      return { slug, name, blurb: LOOK[slug]?.blurb ?? '', art: LOOK[slug]?.art ?? tile, tile };
    }),
    products: products.map(toProduct),
  };
}

export type SortKey = 'relevancia' | 'vendidos' | 'precio-asc' | 'precio-desc';

export interface ProductQuery {
  category?: string;
  q?: string;
  onlyAvailable?: boolean;
  onlyOffers?: boolean;
  sort?: SortKey;
}

const normalize = (text: string) =>
  text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase();

/** Products per category slug, for the category menu. */
export const countByCategory = ({ products }: Catalog, slug: string) =>
  products.filter((product) => product.category === slug).length;

export const getCategory = ({ categories }: Catalog, slug: string) =>
  categories.find((c) => c.slug === slug);

export const isOffer = (product: Product) => product.listPrice !== undefined;

/** The offer's discount in whole percent, or null when the product is not on offer. */
export const offerPercent = (product: Product) =>
  product.listPrice ? discountPercent(product.price, product.listPrice) : null;

export function findProducts(
  { products }: Catalog,
  { category, q, onlyAvailable, onlyOffers, sort = 'relevancia' }: ProductQuery,
) {
  const needle = q ? normalize(q.trim()) : '';
  const found = products.filter(
    (product) =>
      (!category || product.category === category) &&
      (!needle || normalize(`${product.name} ${product.description}`).includes(needle)) &&
      (!onlyAvailable || product.stock > 0) &&
      (!onlyOffers || isOffer(product)),
  );
  const inStockFirst = (a: Product, b: Product) => Number(b.stock > 0) - Number(a.stock > 0);
  const sorters: Record<SortKey, (a: Product, b: Product) => number> = {
    relevancia: (a, b) => inStockFirst(a, b) || Number(!!b.popular) - Number(!!a.popular),
    // The best sellers by their place, then the rest as recommended.
    vendidos: (a, b) =>
      inStockFirst(a, b) ||
      (a.rank ?? Infinity) - (b.rank ?? Infinity) ||
      Number(!!b.popular) - Number(!!a.popular),
    'precio-asc': (a, b) => a.price - b.price,
    'precio-desc': (a, b) => b.price - a.price,
  };
  return [...found].sort(sorters[sort]);
}

/** A way out of an empty result, with how many products it leads to. */
export interface Rescue {
  /** What it drops: the filters, or the category the search ran in. */
  kind: 'filters' | 'category';
  to: string;
  count: number;
}

/** The way out of an empty result that keeps the most of what was asked: drop the filters, then
 * the category. Null when neither finds anything. */
export function rescueFor(
  catalog: Catalog,
  category: string | undefined,
  q: string,
  filtered: boolean,
): Rescue | null {
  const search = q ? `?q=${encodeURIComponent(q)}` : '';
  if (filtered) {
    const count = findProducts(catalog, { category, q }).length;
    if (count)
      return {
        kind: 'filters',
        to: `/catalogo${category ? `/${category}` : ''}${search}`,
        count,
      };
  }
  if (category && q) {
    const count = findProducts(catalog, { q }).length;
    if (count) return { kind: 'category', to: `/catalogo${search}`, count };
  }
  return null;
}

export const offers = ({ products }: Catalog) =>
  products.filter((product) => isOffer(product) && product.stock > 0);

/** The best sellers the API ranked, best first; none until the shop has sold for a while. */
export const popular = ({ products }: Catalog) =>
  products
    .filter((product) => product.popular && product.stock > 0)
    .sort((a, b) => (a.rank ?? Infinity) - (b.rank ?? Infinity));

export function related({ products }: Catalog, product: Product, limit = 4) {
  return products
    .filter(
      (other) =>
        other.category === product.category && other.slug !== product.slug && other.stock > 0,
    )
    .slice(0, limit);
}
