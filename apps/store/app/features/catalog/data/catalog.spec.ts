import { qty } from '@qb/domain';
import { describe, expect, it } from 'vitest';
import { catalog, DEMO, product } from '../../../test/catalog';
import {
  countByCategory,
  findProducts,
  offerPercent,
  offers,
  popular,
  related,
  rescueFor,
  toProduct,
  type Product,
} from './catalog';

const slugs = (products: Product[]) => products.map((each) => each.slug);

describe('the catalogue from the API', () => {
  it('has unique slugs, known categories and whole cents', () => {
    expect(new Set(slugs(catalog.products)).size).toBe(catalog.products.length);
    const categories = new Set(catalog.categories.map((category) => category.slug));
    for (const item of catalog.products) {
      expect(categories.has(item.category), item.slug).toBe(true);
      expect(Number.isInteger(item.price), item.slug).toBe(true);
      if (item.listPrice !== undefined)
        expect(item.listPrice, item.slug).toBeGreaterThan(item.price);
    }
  });

  it('counts the products of each category', () => {
    const total = catalog.categories.reduce(
      (sum, category) => sum + countByCategory(catalog, category.slug),
      0,
    );
    expect(total).toBe(catalog.products.length);
    expect(countByCategory(catalog, 'nada')).toBe(0);
  });
});

describe('findProducts', () => {
  it('returns everything with no query, sold out last', () => {
    const found = findProducts(catalog, {});
    expect(found).toHaveLength(catalog.products.length);
    const firstSoldOut = found.findIndex((item) => item.stock === 0);
    expect(found.slice(firstSoldOut).every((item) => item.stock === 0)).toBe(true);
  });

  it('puts popular products first among those in stock', () => {
    const inStock = findProducts(catalog, {}).filter((item) => item.stock > 0);
    const firstPlain = inStock.findIndex((item) => !item.popular);
    expect(inStock.slice(firstPlain).some((item) => item.popular)).toBe(false);
  });

  it('sorts the best sellers by their place, the rest after them as recommended', () => {
    const found = findProducts(catalog, { sort: 'vendidos' }).filter((item) => item.stock > 0);
    const ranks = found.flatMap((item) => (item.rank === undefined ? [] : [item.rank]));
    expect(ranks).toEqual([...ranks].sort((a, b) => a - b));
    const firstUnranked = found.findIndex((item) => item.rank === undefined);
    expect(found.slice(firstUnranked).some((item) => item.rank !== undefined)).toBe(false);
    // The home's «Lo más pedido» keeps the same order.
    const best = popular(catalog).map((item) => item.rank);
    expect(best).toEqual([...best].sort((a = 0, b = 0) => a - b));
  });

  it('narrows to a category', () => {
    const found = findProducts(catalog, { category: 'papeleria' });
    expect(found.length).toBe(countByCategory(catalog, 'papeleria'));
    expect(found.every((item) => item.category === 'papeleria')).toBe(true);
  });

  it('searches name and description, ignoring accents, case and spaces', () => {
    expect(slugs(findProducts(catalog, { q: 'jabon' }))).toEqual(['jabon-de-bano']);
    expect(slugs(findProducts(catalog, { q: '  JABÓN ' }))).toEqual(['jabon-de-bano']);
    expect(slugs(findProducts(catalog, { q: 'grafito' }))).toEqual(['lapiz-hb']);
    expect(findProducts(catalog, { q: 'zzz' })).toEqual([]);
  });

  it('keeps only products in stock, or only offers', () => {
    expect(findProducts(catalog, { onlyAvailable: true }).every((item) => item.stock > 0)).toBe(
      true,
    );
    expect(slugs(findProducts(catalog, { onlyAvailable: true }))).not.toContain('leche-en-polvo');
    const deals = findProducts(catalog, { onlyOffers: true });
    expect(deals.length).toBeGreaterThan(0);
    expect(deals.every((item) => item.listPrice !== undefined)).toBe(true);
  });

  it('sorts by price both ways', () => {
    const up = findProducts(catalog, { sort: 'precio-asc' }).map((item) => item.price);
    expect(up).toEqual([...up].sort((a, b) => a - b));
    const down = findProducts(catalog, { sort: 'precio-desc' }).map((item) => item.price);
    expect(down).toEqual([...up].reverse());
  });

  it('combines every criterion', () => {
    const found = findProducts(catalog, {
      category: 'alimentos',
      onlyAvailable: true,
      onlyOffers: true,
      sort: 'precio-asc',
    });
    expect(slugs(found)).toEqual(['frijoles-negros', 'azucar', 'cafe-molido']);
  });

  it('does not reorder the catalog itself', () => {
    const before = slugs(catalog.products);
    findProducts(catalog, { sort: 'precio-desc' });
    expect(slugs(catalog.products)).toEqual(before);
  });
});

describe('offers and shelves', () => {
  it('gives the discount in whole percent, null off offer', () => {
    expect(offerPercent(product('cafe-molido'))).toBe(11);
    expect(offerPercent(product('arroz'))).toBeNull();
  });

  it('offers and popular leave sold-out products out', () => {
    expect(offers(catalog).every((item) => item.listPrice !== undefined && item.stock > 0)).toBe(
      true,
    );
    expect(popular(catalog).every((item) => item.popular && item.stock > 0)).toBe(true);
  });

  it('relates products of the same category, in stock, never the product itself', () => {
    const rice = product('arroz');
    const others = related(catalog, rice);
    expect(others.length).toBeLessThanOrEqual(4);
    expect(slugs(others)).not.toContain('arroz');
    expect(slugs(others)).not.toContain('leche-en-polvo');
    expect(others.every((item) => item.category === 'alimentos')).toBe(true);
    expect(related(catalog, rice, 2)).toHaveLength(2);
  });
});

describe('rescueFor', () => {
  it('drops the filters first, keeping the category and the search', () => {
    expect(rescueFor(catalog, 'alimentos', 'leche', true)).toEqual({
      kind: 'filters',
      to: '/catalogo/alimentos?q=leche',
      count: 1,
    });
    expect(rescueFor(catalog, undefined, '', true)).toEqual({
      kind: 'filters',
      to: '/catalogo',
      count: catalog.products.length,
    });
  });

  it('then drops the category the search ran in', () => {
    expect(rescueFor(catalog, 'alimentos', 'jabón', false)).toEqual({
      kind: 'category',
      to: `/catalogo?q=${encodeURIComponent('jabón')}`,
      count: 1,
    });
  });

  it('is null when nothing would find anything', () => {
    expect(rescueFor(catalog, undefined, 'zzz', false)).toBeNull();
    expect(rescueFor(catalog, 'alimentos', 'zzz', true)).toBeNull();
  });
});

describe('a product from the API', () => {
  const coffee = DEMO.products.find((each) => each.slug === 'cafe-molido');
  if (!coffee) throw new Error('no coffee in the demo');

  it('can be ordered up to what is left when little is, a basketful when there is plenty', () => {
    expect(toProduct(coffee).stock).toBe(3);
    expect(toProduct({ ...coffee, left: null }).stock).toBe(99);
    expect(toProduct({ ...coffee, available: false, left: qty(0) }).stock).toBe(0);
    // Half a pound left of a loose good still lets one be ordered.
    expect(toProduct({ ...coffee, unit: 'lb', left: qty(500) }).stock).toBe(1);
    expect(toProduct(coffee).photo).toBeUndefined();
    expect(
      toProduct({ ...coffee, imageUrl: 'https://api.test/p-512', imageSrcSet: 'a 256w, b 512w' })
        .photo,
    ).toEqual({ src: 'https://api.test/p-512', srcSet: 'a 256w, b 512w' });
  });

  it('says how loose goods sell, keeps the offer as list price, and draws its art', () => {
    expect(product('arroz')).toMatchObject({ unit: 'por lb', category: 'alimentos', art: 'rice' });
    expect(product('cafe-molido')).toMatchObject({ unit: '', price: 120000, listPrice: 135000 });
    expect(toProduct({ ...coffee, artKey: null, category: null }).art).toBe('generic');
  });

  it('gives a category the ERP added its own art and no line', () => {
    const fresh = catalog.categories.find((each) => each.slug === 'alimentos');
    expect(fresh).toMatchObject({
      blurb: 'Granos, aceite, café',
      art: 'rice',
      tile: 'cat-alimentos',
    });
  });
});

describe('the shop’s highlight', () => {
  it('leads to the offers, else the best sellers, else nowhere', async () => {
    const { shopLead } = await import('./shop-nav');
    expect(shopLead(catalog)).toBe('offers');
    const noOffers = {
      ...catalog,
      products: catalog.products.map((item) => ({ ...item, listPrice: undefined })),
    };
    expect(shopLead(noOffers)).toBe('best-sellers');
    const nothingSold = {
      ...noOffers,
      products: noOffers.products.map((item) => ({ ...item, popular: false })),
    };
    expect(shopLead(nothingSold)).toBe('none');
  });
});
