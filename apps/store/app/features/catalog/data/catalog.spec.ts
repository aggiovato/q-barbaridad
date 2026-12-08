import { describe, expect, it } from 'vitest';
import {
  CATEGORIES,
  PRODUCTS,
  countByCategory,
  findProducts,
  getProduct,
  offerPercent,
  offers,
  popular,
  related,
  rescueFor,
  type Product,
} from './catalog';

const slugs = (products: Product[]) => products.map((product) => product.slug);
const product = (slug: string) => {
  const found = getProduct(slug);
  if (!found) throw new Error(`no product ${slug}`);
  return found;
};

describe('the demo catalog', () => {
  it('has unique slugs, known categories and whole cents', () => {
    expect(new Set(slugs(PRODUCTS)).size).toBe(PRODUCTS.length);
    const categories = new Set(CATEGORIES.map((category) => category.slug));
    for (const item of PRODUCTS) {
      expect(categories.has(item.category), item.slug).toBe(true);
      expect(Number.isInteger(item.price), item.slug).toBe(true);
      if (item.listPrice !== undefined)
        expect(item.listPrice, item.slug).toBeGreaterThan(item.price);
    }
  });

  it('counts the products of each category', () => {
    const total = CATEGORIES.reduce((sum, category) => sum + countByCategory(category.slug), 0);
    expect(total).toBe(PRODUCTS.length);
    expect(countByCategory('nada')).toBe(0);
  });
});

describe('findProducts', () => {
  it('returns everything with no query, sold out last', () => {
    const found = findProducts({});
    expect(found).toHaveLength(PRODUCTS.length);
    const firstSoldOut = found.findIndex((item) => item.stock === 0);
    expect(found.slice(firstSoldOut).every((item) => item.stock === 0)).toBe(true);
  });

  it('puts popular products first among those in stock', () => {
    const inStock = findProducts({}).filter((item) => item.stock > 0);
    const firstPlain = inStock.findIndex((item) => !item.popular);
    expect(inStock.slice(firstPlain).some((item) => item.popular)).toBe(false);
  });

  it('narrows to a category', () => {
    const found = findProducts({ category: 'papeleria' });
    expect(found.length).toBe(countByCategory('papeleria'));
    expect(found.every((item) => item.category === 'papeleria')).toBe(true);
  });

  it('searches name and description, ignoring accents, case and spaces', () => {
    expect(slugs(findProducts({ q: 'jabon' }))).toEqual(['jabon-de-bano']);
    expect(slugs(findProducts({ q: '  JABÓN ' }))).toEqual(['jabon-de-bano']);
    expect(slugs(findProducts({ q: 'grafito' }))).toEqual(['lapiz-hb']);
    expect(findProducts({ q: 'zzz' })).toEqual([]);
  });

  it('keeps only products in stock, or only offers', () => {
    expect(findProducts({ onlyAvailable: true }).every((item) => item.stock > 0)).toBe(true);
    expect(slugs(findProducts({ onlyAvailable: true }))).not.toContain('leche-en-polvo');
    const deals = findProducts({ onlyOffers: true });
    expect(deals.length).toBeGreaterThan(0);
    expect(deals.every((item) => item.listPrice !== undefined)).toBe(true);
  });

  it('sorts by price both ways', () => {
    const up = findProducts({ sort: 'precio-asc' }).map((item) => item.price);
    expect(up).toEqual([...up].sort((a, b) => a - b));
    const down = findProducts({ sort: 'precio-desc' }).map((item) => item.price);
    expect(down).toEqual([...up].reverse());
  });

  it('combines every criterion', () => {
    const found = findProducts({
      category: 'alimentos',
      onlyAvailable: true,
      onlyOffers: true,
      sort: 'precio-asc',
    });
    expect(slugs(found)).toEqual(['frijoles-negros', 'azucar', 'cafe-molido']);
  });

  it('does not reorder the catalog itself', () => {
    const before = slugs(PRODUCTS);
    findProducts({ sort: 'precio-desc' });
    expect(slugs(PRODUCTS)).toEqual(before);
  });
});

describe('offers and shelves', () => {
  it('gives the discount in whole percent, null off offer', () => {
    expect(offerPercent(product('cafe-molido'))).toBe(11);
    expect(offerPercent(product('arroz'))).toBeNull();
  });

  it('offers and popular leave sold-out products out', () => {
    expect(offers().every((item) => item.listPrice !== undefined && item.stock > 0)).toBe(true);
    expect(popular().every((item) => item.popular && item.stock > 0)).toBe(true);
  });

  it('relates products of the same category, in stock, never the product itself', () => {
    const rice = product('arroz');
    const others = related(rice);
    expect(others.length).toBeLessThanOrEqual(4);
    expect(slugs(others)).not.toContain('arroz');
    expect(slugs(others)).not.toContain('leche-en-polvo');
    expect(others.every((item) => item.category === 'alimentos')).toBe(true);
    expect(related(rice, 2)).toHaveLength(2);
  });
});

describe('rescueFor', () => {
  it('drops the filters first, keeping the category and the search', () => {
    expect(rescueFor('alimentos', 'leche', true)).toEqual({
      kind: 'filters',
      to: '/catalogo/alimentos?q=leche',
      count: 1,
    });
    expect(rescueFor(undefined, '', true)).toEqual({
      kind: 'filters',
      to: '/catalogo',
      count: PRODUCTS.length,
    });
  });

  it('then drops the category the search ran in', () => {
    expect(rescueFor('alimentos', 'jabón', false)).toEqual({
      kind: 'category',
      to: `/catalogo?q=${encodeURIComponent('jabón')}`,
      count: 1,
    });
  });

  it('is null when nothing would find anything', () => {
    expect(rescueFor(undefined, 'zzz', false)).toBeNull();
    expect(rescueFor('alimentos', 'zzz', true)).toBeNull();
  });
});
