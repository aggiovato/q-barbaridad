// @vitest-environment happy-dom
import 'fake-indexeddb/auto';
import { ProductRow as ProductRowSchema } from '@qb/contracts';
import { basisPoints, cents, qty } from '@qb/domain';
import { beforeEach, describe, expect, it } from 'vitest';
import { db, wipeLocalData } from '../../db/database';
import type { ProductRow } from '../../db/db.types';
import { id, PRODUCT } from '../../test/fake-api';
import { createProduct, editProduct, setLifecycle } from './actions/save-product';
import {
  checkDraft,
  draftFrom,
  priceWarnings,
  productMargin,
  refusalText,
  editChanges,
  emptyDraft,
  filterProducts,
  readFilters,
  suggestedSlug,
  writeFilters,
} from './products';
import type { DraftContext, ProductDraft, ProductFilters } from './products.types';

const FOOD = id(900);

const product = (overrides: Partial<Record<keyof ProductRow, unknown>> = {}): ProductRow =>
  ProductRowSchema.parse({ ...PRODUCT, categoryId: FOOD, ...overrides });

const RICE = product({ id: id(101), name: 'Arroz', slug: 'arroz', onHand: 40000 });
const COFFEE = product({
  id: id(102),
  name: 'Café molido',
  slug: 'cafe-molido',
  sku: 'CAF-250',
  unit: 'u',
  onHand: 2000,
});
const SOAP = product({
  id: id(103),
  name: 'Jabón',
  slug: 'jabon',
  online: false,
  lifecycle: 'paused',
});
const CANDLE = product({ id: id(104), name: 'Vela', slug: 'vela', lifecycle: 'retired' });
const ALL = [SOAP, CANDLE, COFFEE, RICE];

const FILTERS: ProductFilters = { query: '', state: 'current', place: 'all', low: false };
const names = (products: ProductRow[]) => products.map(({ name }) => name);

describe('the list', () => {
  it('shows active and paused products by name, retired ones only when asked', () => {
    expect(names(filterProducts(ALL, FILTERS))).toEqual(['Arroz', 'Café molido', 'Jabón']);
    expect(names(filterProducts(ALL, { ...FILTERS, state: 'retired' }))).toEqual(['Vela']);
    expect(filterProducts(ALL, { ...FILTERS, state: 'all' })).toHaveLength(4);
  });

  it('finds by name, barcode or slug, and filters by where it sells and low stock', () => {
    expect(names(filterProducts(ALL, { ...FILTERS, query: 'cafe' }))).toEqual(['Café molido']);
    expect(names(filterProducts(ALL, { ...FILTERS, query: 'caf-250' }))).toEqual(['Café molido']);
    expect(names(filterProducts(ALL, { ...FILTERS, query: 'jabon' }))).toEqual(['Jabón']);
    expect(names(filterProducts(ALL, { ...FILTERS, place: 'counter' }))).toEqual(['Jabón']);
    expect(names(filterProducts(ALL, { ...FILTERS, low: true }))).toEqual(['Café molido']);
  });

  it('gives the owner each product’s margin, in warning under the shop’s minimum', () => {
    const coffee = product({ lastCost: 100000, price: 135000, offerPrice: 120000 });
    expect(productMargin(coffee, basisPoints(0))).toEqual({ onPrice: 1667, tone: 'ok' });
    expect(productMargin(coffee, basisPoints(2000))?.tone).toBe('low');
    expect(productMargin(product({ lastCost: 150000, price: 135000 }), basisPoints(0))?.tone).toBe(
      'loss',
    );
    expect(productMargin(product({ lastCost: undefined }), basisPoints(0))).toBeUndefined();
  });

  it('says why the server refused a change in the shop’s words', () => {
    expect(refusalText('slug_taken')).toBe('otro producto ya usa este enlace');
    expect(refusalText('whatever')).toBe('el servidor no lo aceptó');
  });

  it('keeps its filters in the URL, leaving out the defaults', () => {
    const filters: ProductFilters = { query: 'café', state: 'paused', place: 'online', low: true };
    expect(readFilters(writeFilters(filters))).toEqual(filters);
    expect(writeFilters(FILTERS).toString()).toBe('');
    expect(readFilters(new URLSearchParams('estado=nope'))).toEqual(FILTERS);
  });
});

const context = (overrides: Partial<DraftContext> = {}): DraftContext => ({
  slugs: new Map(ALL.map(({ slug, id: productId }) => [slug, productId])),
  skus: new Map([['CAF-250', COFFEE.id]]),
  names: new Map(ALL.map(({ id: productId, name }) => [productId, name])),
  ...overrides,
});

const draft = (overrides: Partial<ProductDraft> = {}): ProductDraft => ({
  ...emptyDraft(),
  categoryId: FOOD,
  name: 'Arroz largo',
  slug: 'arroz-largo',
  cost: '195',
  price: '260',
  ...overrides,
});

const errorsOf = (check: ReturnType<typeof checkDraft>) => (check.ok ? {} : check.errors);

describe('the product form', () => {
  it('suggests the free form of the name as the slug', () => {
    expect(suggestedSlug('Café molido', context().slugs)).toBe('cafe-molido-2');
    expect(suggestedSlug('  ', context().slugs)).toBe('');
  });

  it('reads what was typed into a product, money and stock included', () => {
    const check = checkDraft(
      draft({ offerActive: true, offerPercent: '10', openingStock: '3,5', unit: 'lb' }),
      context(),
    );
    expect(check).toEqual({
      ok: true,
      values: expect.objectContaining({
        slug: 'arroz-largo',
        cost: cents(19500),
        price: cents(26000),
        offer: { active: true, percent: 10 },
        offerPrice: cents(23400),
        openingStock: qty(3500),
        sku: null,
        description: null,
      }),
    });
  });

  it('says what to fix: a taken slug or code, an offer percent out of range, a split unit', () => {
    expect(
      errorsOf(
        checkDraft(
          draft({
            slug: 'arroz',
            sku: 'CAF-250',
            offerActive: true,
            offerPercent: '95',
            openingStock: '1,5',
          }),
          context(),
        ),
      ),
    ).toEqual({
      slug: 'Otro producto ya usa este enlace. Prueba con «arroz-2».',
      sku: 'Este código ya es de «Café molido».',
      offerPercent: 'Escribe cuánto descuenta, un número entero del 1 al 90.',
      openingStock: 'Por unidad se cuentan enteros: escribe un número sin decimales.',
    });
    expect(errorsOf(checkDraft(draft({ slug: 'Arroz Largo', price: '' }), context()))).toEqual({
      slug: expect.stringContaining('minúsculas'),
      price: expect.stringContaining('precio de venta'),
    });
  });

  it('asks for the name and a category, and not for a slug while there is no name', () => {
    expect(errorsOf(checkDraft(draft({ name: '', slug: '', categoryId: '' }), context()))).toEqual({
      name: 'Escribe el nombre del producto.',
      categoryId: 'Elige su categoría: es la sección donde aparece en la tienda.',
    });
  });

  it('asks to confirm, never refuses, a price under the minimum or an offer under the cost', () => {
    const check = checkDraft(
      draft({ price: '260', offerActive: true, offerPercent: '31' }),
      context(),
    );
    if (!check.ok) throw new Error('a low margin is not an error');
    expect(priceWarnings(check.values, cents(19500), basisPoints(3000))).toEqual([
      'El precio deja 25\u00a0% de margen, menos del mínimo de la tienda (30\u00a0%).',
      'La oferta (179 CUP) está por debajo del costo.',
    ]);
    expect(priceWarnings(check.values, cents(10000), basisPoints(0))).toEqual([]);
    expect(priceWarnings(check.values, undefined, basisPoints(3000))).toEqual([]);
  });

  it('never checks or changes the slug of a product that exists', () => {
    const editing = context({ productId: COFFEE.id, lastCost: cents(90000) });
    const check = checkDraft({ ...draftFrom(COFFEE), slug: 'cualquier cosa' }, editing);
    expect(check.ok).toBe(true);
  });

  it('sends only what an edit changed', () => {
    const check = checkDraft(
      { ...draftFrom(COFFEE), price: '1.400', artKey: 'coffee' },
      context({ productId: COFFEE.id, lastCost: cents(0) }),
    );
    if (!check.ok) throw new Error('the draft should pass');
    expect(editChanges(COFFEE, check.values)).toEqual({ price: cents(140000), artKey: 'coffee' });
  });
});

describe('saving', () => {
  beforeEach(async () => {
    await wipeLocalData();
    await db.products.bulkPut(ALL);
  });

  it('creates a product on the device and queues it with the chosen slug', async () => {
    const check = checkDraft(draft({ openingStock: '12', artKey: 'rice' }), context());
    if (!check.ok) throw new Error('the draft should pass');
    const productId = await createProduct(check.values);
    expect(await db.products.get(productId)).toMatchObject({
      name: 'Arroz largo',
      slug: 'arroz-largo',
      onHand: 12000,
      lifecycle: 'active',
      artKey: 'rice',
    });
    const [entry] = await db.outbox.toArray();
    expect(entry?.command).toMatchObject({
      type: 'product.create',
      payload: { productId, slug: 'arroz-largo', openingStock: 12000, cost: 19500 },
    });
  });

  it('queues nothing when an edit changed nothing, and one edit when it did', async () => {
    const same = checkDraft(draftFrom(RICE), context({ productId: RICE.id, lastCost: cents(0) }));
    if (!same.ok) throw new Error('the draft should pass');
    expect(await editProduct(RICE.id, same.values)).toBe(false);
    expect(await db.outbox.count()).toBe(0);

    expect(await editProduct(RICE.id, { ...same.values, online: false })).toBe(true);
    expect((await db.products.get(RICE.id))?.online).toBe(false);
    expect((await db.outbox.toArray()).map(({ command }) => command.payload)).toEqual([
      { productId: RICE.id, online: false },
    ]);
  });

  it('pauses and retires through the lifecycle, never deleting', async () => {
    await setLifecycle(RICE.id, 'pause');
    await setLifecycle(RICE.id, 'retire');
    expect((await db.products.get(RICE.id))?.lifecycle).toBe('retired');
    await expect(setLifecycle(RICE.id, 'pause')).rejects.toThrow();
    expect(await db.outbox.count()).toBe(2);
  });
});
