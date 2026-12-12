import { PlacedOrder, StoreCatalog } from '@qb/contracts';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { services } from '../../services';
import { RETIRED, RICE, seedProducts, SOAP } from '../../test/fixtures';
import { startApi, type Api } from '../../test/harness';

let api: Api;
beforeAll(async () => {
  api = await startApi();
});
afterAll(() => api.stop());

const id = (n: number) => `019afb3c-0000-7000-8000-${String(n).padStart(12, '0')}`;

beforeEach(async () => {
  await api.reset();
  await seedProducts(api);
});

const order = (n: number, lines: { productId: string; qty: number }[], extra = {}) => ({
  id: id(n),
  customerName: 'Ana Pérez',
  customerPhone: '51234567',
  hold: 'standard',
  fulfilment: 'pickup',
  lines,
  ...extra,
});

const reserved = async (pid: string) =>
  (
    await api.db
      .prepare('SELECT reserved_milli AS r FROM products WHERE id = ?')
      .bind(pid)
      .first<{ r: number }>()
  )?.r;

describe('placing an order', () => {
  it('numbers it, reserves its goods and adds up its total', async () => {
    const response = await api.call('/store/orders', {
      json: order(1, [
        { productId: RICE, qty: 1500 },
        { productId: SOAP, qty: 1000 },
      ]),
    });
    expect(response.status).toBe(201);
    const placed = await response.json();
    expect(placed).toMatchObject({
      code: 'QB_0001AA',
      status: 'placed',
      goods: 49000,
      total: 49000,
    });
    expect(await reserved(RICE)).toBe(1500);
    expect(await reserved(SOAP)).toBe(1000);
    // The soap is now held: the store shows it as unavailable.
    const { products } = StoreCatalog.parse(await (await api.call('/store/catalog')).json());
    expect(products.find((product) => product.id === SOAP)?.available).toBe(false);
  });

  it('returns the same order when the browser sends it again', async () => {
    const body = order(1, [{ productId: RICE, qty: 1000 }]);
    const first = await (await api.call('/store/orders', { json: body })).json();
    const again = await (await api.call('/store/orders', { json: body })).json();
    expect(again).toEqual(first);
    expect(await reserved(RICE)).toBe(1000);
  });

  it('holds nothing when a line cannot be covered, and says what is left', async () => {
    const response = await api.call('/store/orders', {
      json: order(1, [
        { productId: RICE, qty: 1000 },
        { productId: SOAP, qty: 2000 },
        { productId: RETIRED, qty: 1000 },
      ]),
    });
    expect(response.status).toBe(409);
    expect(await response.json()).toEqual({
      code: 'short',
      short: [
        { productId: SOAP, available: 1000 },
        { productId: RETIRED, available: 0 },
      ],
    });
    expect(await reserved(RICE)).toBe(0);
  });

  it('gives the last unit to one order only, however close they arrive', async () => {
    const results = await Promise.all(
      [1, 2, 3].map((n) =>
        api.call('/store/orders', { json: order(n, [{ productId: SOAP, qty: 1000 }]) }),
      ),
    );
    expect(results.map((r) => r.status).sort()).toEqual([201, 409, 409]);
    expect(await reserved(SOAP)).toBe(1000);
  });

  it('refuses half a pack, and options the shop has not priced yet', async () => {
    const half = await api.call('/store/orders', {
      json: order(1, [{ productId: SOAP, qty: 500 }]),
    });
    expect(half.status).toBe(422);
    expect(await half.json()).toEqual({ code: 'invalid_quantity' });

    const delivery = order(2, [{ productId: RICE, qty: 1000 }], {
      fulfilment: 'delivery',
      deliveryAddress: 'Calle 23',
    });
    const unpriced = await api.call('/store/orders', { json: delivery });
    expect(unpriced.status).toBe(422);
    expect(await unpriced.json()).toEqual({ code: 'option_unavailable', option: 'delivery' });

    await api.db.prepare('UPDATE settings SET delivery_fee_cents = 15000').run();
    const priced = await (await api.call('/store/orders', { json: delivery })).json();
    expect(priced).toMatchObject({ goods: 26000, deliveryFee: 15000, total: 41000 });
  });

  it('rejects a malformed order with the fields to fix', async () => {
    const response = await api.call('/store/orders', {
      json: { ...order(1, []), customerPhone: '123' },
    });
    expect(response.status).toBe(400);
    expect(await response.json()).toMatchObject({
      code: 'invalid_request',
      issues: { customerPhone: expect.anything(), lines: expect.anything() },
    });
  });
});

describe('looking an order up', () => {
  it('opens with the link secret or the phone digits, and a wrong guess looks like no order', async () => {
    const placed = PlacedOrder.parse(
      await (
        await api.call('/store/orders', { json: order(1, [{ productId: RICE, qty: 2000 }]) })
      ).json(),
    );

    const bySecret = await api.call('/store/orders/lookup', {
      json: { code: 'qb_0001aa', secret: placed.lookupSecret },
    });
    expect(bySecret.status).toBe(200);
    expect(await bySecret.json()).toMatchObject({
      code: 'QB_0001AA',
      lines: [{ name: 'Arroz', unit: 'lb', qty: 2000, unitPrice: 26000, amount: 52000 }],
    });
    expect(bySecret.headers.get('Cache-Control')).toBe('no-store');

    expect(
      (await api.call('/store/orders/lookup', { json: { code: 'QB_0001AA', phoneLast4: '4567' } }))
        .status,
    ).toBe(200);
    const wrong = await api.call('/store/orders/lookup', {
      json: { code: 'QB_0001AA', phoneLast4: '0000' },
    });
    const missing = await api.call('/store/orders/lookup', {
      json: { code: 'QB_0099AA', phoneLast4: '4567' },
    });
    expect([wrong.status, missing.status]).toEqual([404, 404]);
    expect(await wrong.json()).toEqual(await missing.json());
  });
});

describe('expiry', () => {
  it('expires held orders past their time and frees their goods', async () => {
    await api.call('/store/orders', { json: order(1, [{ productId: RICE, qty: 3000 }]) });
    const row = await api.db
      .prepare('SELECT expires_at AS e FROM customer_orders')
      .first<{ e: number }>();
    const expiresAt = row?.e ?? 0;
    expect(await services(api.env, () => expiresAt - 1).orders.expireDueOrders()).toBe(0);
    expect(await services(api.env, () => expiresAt + 1).orders.expireDueOrders()).toBe(1);
    expect(await reserved(RICE)).toBe(0);
    const status = await api.db
      .prepare('SELECT status FROM customer_orders')
      .first<{ status: string }>();
    expect(status?.status).toBe('expired');
  });
});
