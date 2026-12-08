import { discountPercent, fromPesos, type Cents } from '@qb/domain';
import type { ArtKey } from '@qb/ui/components';

/**
 * SYNTHETIC demonstration catalog: everyday goods with example prices and offers, not the shop's.
 * Loaders read it through the functions below, so swapping in the API (D1) later touches only
 * this file. The UI labels prices and offers as examples.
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
  /** Presentation as sold: «1 lb», «500 ml». */
  unit: string;
  category: string;
  price: Cents;
  /** Price before an offer; present only on offers. */
  listPrice?: Cents;
  /** Units left; 0 means sold out. */
  stock: number;
  art: ArtKey;
  popular?: boolean;
  description: string;
}

export const CATEGORIES: Category[] = [
  {
    slug: 'alimentos',
    name: 'Alimentos',
    blurb: 'Granos, aceite, café',
    art: 'rice',
    tile: 'cat-alimentos',
  },
  { slug: 'hogar', name: 'Hogar', blurb: 'Limpieza y cocina', art: 'detergent', tile: 'cat-hogar' },
  { slug: 'aseo', name: 'Aseo', blurb: 'Jabón y cuidado', art: 'soap', tile: 'cat-aseo' },
  {
    slug: 'papeleria',
    name: 'Papelería',
    blurb: 'Escuela y oficina',
    art: 'notebook',
    tile: 'cat-papeleria',
  },
  {
    slug: 'mas',
    name: 'Y mucho más',
    blurb: 'Pilas, velas y más',
    art: 'batteries',
    tile: 'cat-mas',
  },
];

const p = (pesos: number) => fromPesos(pesos);

export const PRODUCTS: Product[] = [
  {
    slug: 'arroz',
    name: 'Arroz',
    unit: '1 lb',
    category: 'alimentos',
    price: p(260),
    stock: 40,
    art: 'rice',
    popular: true,
    description: 'Arroz blanco de grano largo, por libra.',
  },
  {
    slug: 'frijoles-negros',
    name: 'Frijoles negros',
    unit: '1 lb',
    category: 'alimentos',
    price: p(380),
    listPrice: p(420),
    stock: 22,
    art: 'beans',
    popular: true,
    description: 'Frijoles negros secos, por libra.',
  },
  {
    slug: 'aceite-vegetal',
    name: 'Aceite vegetal',
    unit: '1 L',
    category: 'alimentos',
    price: p(950),
    stock: 6,
    art: 'oil',
    popular: true,
    description: 'Aceite vegetal para cocinar, botella de un litro.',
  },
  {
    slug: 'cafe-molido',
    name: 'Café molido',
    unit: '250 g',
    category: 'alimentos',
    price: p(1200),
    listPrice: p(1350),
    stock: 3,
    art: 'coffee',
    popular: true,
    description: 'Café molido, paquete de 250 gramos.',
  },
  {
    slug: 'azucar',
    name: 'Azúcar refino',
    unit: '1 kg',
    category: 'alimentos',
    price: p(420),
    listPrice: p(460),
    stock: 18,
    art: 'sugar',
    description: 'Azúcar refino, bolsa de un kilo.',
  },
  {
    slug: 'leche-en-polvo',
    name: 'Leche en polvo',
    unit: '1 kg',
    category: 'alimentos',
    price: p(2400),
    stock: 0,
    art: 'milk-powder',
    description: 'Leche entera en polvo, bolsa de un kilo.',
  },
  {
    slug: 'detergente',
    name: 'Detergente en polvo',
    unit: '500 g',
    category: 'hogar',
    price: p(450),
    stock: 14,
    art: 'detergent',
    popular: true,
    description: 'Detergente en polvo para ropa, 500 gramos.',
  },
  {
    slug: 'lavaplatos',
    name: 'Lavaplatos',
    unit: '500 ml',
    category: 'hogar',
    price: p(380),
    listPrice: p(420),
    stock: 9,
    art: 'dish-soap',
    description: 'Lavaplatos líquido, 500 mililitros.',
  },
  {
    slug: 'fosforos',
    name: 'Fósforos',
    unit: '10 cajas',
    category: 'hogar',
    price: p(120),
    stock: 25,
    art: 'matches',
    description: 'Paquete de diez cajas de fósforos.',
  },
  {
    slug: 'velas',
    name: 'Velas',
    unit: '4 u',
    category: 'mas',
    price: p(240),
    stock: 0,
    art: 'candles',
    description: 'Paquete de cuatro velas blancas.',
  },
  {
    slug: 'jabon-de-bano',
    name: 'Jabón de baño',
    unit: '1 u',
    category: 'aseo',
    price: p(150),
    listPrice: p(170),
    stock: 30,
    art: 'soap',
    popular: true,
    description: 'Pastilla de jabón de baño.',
  },
  {
    slug: 'libreta-escolar',
    name: 'Libreta escolar',
    unit: '100 hojas',
    category: 'papeleria',
    price: p(180),
    stock: 35,
    art: 'notebook',
    popular: true,
    description: 'Libreta de rayas, 100 hojas.',
  },
  {
    slug: 'lapiz-hb',
    name: 'Lápiz HB',
    unit: '1 u',
    category: 'papeleria',
    price: p(40),
    stock: 60,
    art: 'pencil',
    description: 'Lápiz de grafito HB.',
  },
  {
    slug: 'boligrafo-azul',
    name: 'Bolígrafo azul',
    unit: '1 u',
    category: 'papeleria',
    price: p(60),
    listPrice: p(75),
    stock: 4,
    art: 'pen',
    description: 'Bolígrafo de tinta azul.',
  },
  {
    slug: 'pilas-aa',
    name: 'Pilas AA',
    unit: '2 u',
    category: 'mas',
    price: p(300),
    listPrice: p(340),
    stock: 12,
    art: 'batteries',
    description: 'Pareja de pilas alcalinas AA.',
  },
];

/** At or below this many units a product says how many are left. */
export const LOW_STOCK = 6;

export type SortKey = 'relevancia' | 'precio-asc' | 'precio-desc';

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
export const countByCategory = (slug: string) =>
  PRODUCTS.filter((product) => product.category === slug).length;

export const getCategory = (slug: string) => CATEGORIES.find((c) => c.slug === slug);

export const getProduct = (slug: string) => PRODUCTS.find((product) => product.slug === slug);

export const isOffer = (product: Product) => product.listPrice !== undefined;

/** The offer's discount in whole percent, or null when the product is not on offer. */
export const offerPercent = (product: Product) =>
  product.listPrice ? discountPercent(product.price, product.listPrice) : null;

export function findProducts({
  category,
  q,
  onlyAvailable,
  onlyOffers,
  sort = 'relevancia',
}: ProductQuery) {
  const needle = q ? normalize(q.trim()) : '';
  const found = PRODUCTS.filter(
    (product) =>
      (!category || product.category === category) &&
      (!needle || normalize(`${product.name} ${product.description}`).includes(needle)) &&
      (!onlyAvailable || product.stock > 0) &&
      (!onlyOffers || isOffer(product)),
  );
  const inStockFirst = (a: Product, b: Product) => Number(b.stock > 0) - Number(a.stock > 0);
  const sorters: Record<SortKey, (a: Product, b: Product) => number> = {
    relevancia: (a, b) => inStockFirst(a, b) || Number(!!b.popular) - Number(!!a.popular),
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
  category: string | undefined,
  q: string,
  filtered: boolean,
): Rescue | null {
  const search = q ? `?q=${encodeURIComponent(q)}` : '';
  if (filtered) {
    const count = findProducts({ category, q }).length;
    if (count)
      return {
        kind: 'filters',
        to: `/catalogo${category ? `/${category}` : ''}${search}`,
        count,
      };
  }
  if (category && q) {
    const count = findProducts({ q }).length;
    if (count) return { kind: 'category', to: `/catalogo${search}`, count };
  }
  return null;
}

export const offers = () => PRODUCTS.filter((product) => isOffer(product) && product.stock > 0);
export const popular = () => PRODUCTS.filter((product) => product.popular && product.stock > 0);

export function related(product: Product, limit = 4) {
  return PRODUCTS.filter(
    (other) =>
      other.category === product.category && other.slug !== product.slug && other.stock > 0,
  ).slice(0, limit);
}
