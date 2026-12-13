import { PushResponse, StoreCatalog, StoreProductPage } from '@qb/contracts';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { RICE, seedProducts, SOAP } from '../../test/fixtures';
import { startApi, type Api } from '../../test/harness';
import { signIn, STAFF } from '../../test/sessions';

let api: Api;
beforeAll(async () => {
  api = await startApi();
});
afterAll(() => api.stop());

const FOOD = '019afb3c-0000-7000-8000-00000000c001';
const HIDDEN = '019afb3c-0000-7000-8000-00000000c002';

beforeEach(async () => {
  await api.reset();
  await seedProducts(api);
  await api.db.batch([
    api.db
      .prepare(`INSERT INTO categories (id, name, slug, sort, online) VALUES (?, ?, ?, ?, ?)`)
      .bind(FOOD, 'Alimentos', 'alimentos', 0, 1),
    api.db
      .prepare(`INSERT INTO categories (id, name, slug, sort, online) VALUES (?, ?, ?, ?, ?)`)
      .bind(HIDDEN, 'Interna', 'interna', 1, 0),
    api.db
      .prepare(`UPDATE products SET category_id = ?, description = 'Por libra.' WHERE id = ?`)
      .bind(FOOD, RICE),
  ]);
});

const catalogue = async () => StoreCatalog.parse(await (await api.call('/store/catalog')).json());

let next = 0;
const newId = () => `019afb3c-0000-7000-8000-${(0xd00000 + ++next).toString(16).padStart(12, '0')}`;

describe('store catalogue', () => {
  it('lists the online categories and the products on sale, never the stock figure', async () => {
    const response = await api.call('/store/catalog');
    expect(response.headers.get('Cache-Control')).toBe('public, max-age=60');
    const { categories, products } = StoreCatalog.parse(await response.json());
    expect(categories).toEqual([{ slug: 'alimentos', name: 'Alimentos' }]);
    expect(products.map((p) => p.name)).toEqual(['Jabón', 'Arroz']);
    expect(products[1]).toMatchObject({
      category: { slug: 'alimentos', name: 'Alimentos' },
      description: 'Por libra.',
      available: true,
      // 10 lb on hand: plenty, so no figure.
      left: null,
    });
    expect(products[1]).not.toHaveProperty('onHand');
  });

  it('says how much is left only when little is, and nothing once orders hold it all', async () => {
    expect((await catalogue()).products[0]).toMatchObject({
      price: 10000,
      listPrice: 12000,
      available: true,
      left: 1000,
    });
    await api.db.prepare('UPDATE products SET reserved_milli = 1000 WHERE id = ?').bind(SOAP).run();
    expect((await catalogue()).products[0]).toMatchObject({ available: false, left: 0 });
  });

  it('marks the best sellers before today as popular, with their place', async () => {
    const staff = await signIn(api, 'staff');
    const twoDaysAgo = Date.now() - 2 * 86_400_000;
    const sale = (productId: string) => ({
      id: newId(),
      type: 'sale.register',
      at: twoDaysAgo,
      payload: { saleId: newId(), lines: [{ productId, qty: 1000, unitPrice: 10000 }] },
    });
    // Rice in two sales, soap in one: rice leads.
    const response = await api.call('/sync/push', {
      json: { deviceId: STAFF.device, commands: [sale(SOAP), sale(RICE), sale(RICE)] },
      headers: staff,
    });
    expect(
      PushResponse.parse(await response.json()).results.every(({ status }) => status === 'applied'),
    ).toBe(true);
    const { products } = await catalogue();
    expect(products.map((p) => [p.name, p.popular, p.rank])).toEqual([
      ['Jabón', true, 2],
      ['Arroz', true, 1],
    ]);
  });
});

describe('a product page', () => {
  it('opens a product on sale by its slug', async () => {
    const response = await api.call('/store/products/arroz');
    expect(StoreProductPage.parse(await response.json())).toMatchObject({
      onSale: true,
      product: { name: 'Arroz', slug: 'arroz' },
    });
  });

  it('still opens one no longer on sale, saying so, and answers 404 for an unknown slug', async () => {
    const retired = StoreProductPage.parse(await (await api.call('/store/products/viejo')).json());
    expect(retired).toMatchObject({ onSale: false, product: { name: 'Viejo' } });
    expect((await api.call('/store/products/nada')).status).toBe(404);
  });
});
