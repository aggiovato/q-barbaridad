import { StoreProduct } from '@qb/contracts';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { seedProducts, SOAP } from '../../test/fixtures';
import { startApi, type Api } from '../../test/harness';

let api: Api;
beforeAll(async () => {
  api = await startApi();
});
afterAll(() => api.stop());
beforeEach(async () => {
  await api.reset();
  await seedProducts(api);
});

const catalogue = async () =>
  StoreProduct.array().parse(await (await api.call('/store/products')).json());

describe('store catalogue', () => {
  it('lists active products with their offer and whether they can be ordered, never the stock', async () => {
    const response = await api.call('/store/products');
    const list = StoreProduct.array().parse(await response.json());
    expect(list.map((p) => p.name)).toEqual(['Arroz', 'Jabón']);
    expect(list[1]).toMatchObject({ price: 10000, listPrice: 12000, available: true });
    expect(list[0]).not.toHaveProperty('onHand');
    expect(response.headers.get('Cache-Control')).toBe('public, max-age=60');
  });

  it('shows a product as unavailable once online orders hold all of it', async () => {
    await api.db.prepare('UPDATE products SET reserved_milli = 1000 WHERE id = ?').bind(SOAP).run();
    expect((await catalogue())[1]?.available).toBe(false);
  });
});
