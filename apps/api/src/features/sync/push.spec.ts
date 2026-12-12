import { PushResponse } from '@qb/contracts';
import { qty, stockOnHand } from '@qb/domain';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { RETIRED, RICE, seedProducts, SOAP } from '../../test/fixtures';
import { startApi, type Api } from '../../test/harness';
import { OWNER, signIn, STAFF } from '../../test/sessions';

let api: Api;
beforeAll(async () => {
  api = await startApi();
});
afterAll(() => api.stop());

type Headers = Awaited<ReturnType<typeof signIn>>;
let owner: Headers;
let staff: Headers;
beforeEach(async () => {
  await api.reset();
  await seedProducts(api);
  owner = await signIn(api, 'owner');
  staff = await signIn(api, 'staff');
});

const HOUR = 3_600_000;
/** 10:00 in Havana on 8 December 2026: business day 20261208. */
const T = Date.UTC(2026, 11, 8, 15);
const DAY = 20261208;

let next = 0;
const newId = () => `019afb3c-0000-7000-8000-${(++next).toString(16).padStart(12, '0')}`;
const command = <P extends object>(type: string, payload: P, at = T) => ({
  id: newId(),
  type,
  at,
  payload,
});
const sale = (lines: { productId: string; qty: number; unitPrice: number }[], at = T) =>
  command('sale.register', { saleId: newId(), lines }, at);

async function push(headers: Headers, commands: object[], deviceId?: string) {
  const device = deviceId ?? (headers === owner ? OWNER.device : STAFF.device);
  return api.call('/sync/push', { json: { deviceId: device, commands }, headers });
}
async function results(headers: Headers, commands: object[]) {
  const response = await push(headers, commands);
  expect(response.status).toBe(200);
  return PushResponse.parse(await response.json()).results;
}

const one = <T>(sql: string, ...binds: unknown[]) =>
  api.db
    .prepare(sql)
    .bind(...binds)
    .first<T>();
const stock = async (productId: string) =>
  (
    await one<{ s: number }>(
      'SELECT stock_on_hand_milli AS s FROM products WHERE id = ?',
      productId,
    )
  )?.s;
const opening = async (day: number) =>
  (
    await one<{ o: number }>(
      'SELECT opening_balance_cents AS o FROM cash_sessions WHERE business_day = ?',
      day,
    )
  )?.o;
const cashOf = async (day: number) =>
  (
    await one<{ s: number }>(
      'SELECT coalesce(sum(amount_cents), 0) AS s FROM cash_movements WHERE business_day = ?',
      day,
    )
  )?.s;

describe('pushing sales', () => {
  it('records a sale at the price charged, takes the goods and puts the money in the till', async () => {
    // The device charged the old price: the owner raised it meanwhile, on another phone.
    const register = sale([{ productId: RICE, qty: 1500, unitPrice: 24000 }]);
    expect(await results(staff, [register])).toEqual([{ id: register.id, status: 'applied' }]);
    expect(await stock(RICE)).toBe(8500);
    expect(
      await one('SELECT total_cents AS total, cost_cents AS cost, business_day AS day FROM sales'),
    ).toEqual({
      total: 36000,
      cost: 150,
      day: DAY,
    });
    expect(await opening(DAY)).toBe(0);
    expect(await cashOf(DAY)).toBe(36000);
  });

  it('answers a resent push with the stored results and applies nothing twice', async () => {
    const register = sale([{ productId: RICE, qty: 1000, unitPrice: 26000 }]);
    const first = await results(staff, [register]);
    expect(await results(staff, [register, register])).toEqual([first[0], first[0]]);
    expect(await stock(RICE)).toBe(9000);
    expect(await one('SELECT count(*) AS n FROM sales')).toEqual({ n: 1 });
  });

  it('refuses for good what breaks a rule, and applies the rest of the push', async () => {
    const retired = sale([{ productId: RETIRED, qty: 1000, unitPrice: 500 }]);
    const unknown = sale([
      { productId: '019afb3c-0000-7000-8000-00000000ffff', qty: 1000, unitPrice: 1 },
    ]);
    const good = sale([{ productId: SOAP, qty: 1000, unitPrice: 10000 }]);
    expect(await results(staff, [retired, unknown, good])).toEqual([
      expect.objectContaining({ id: retired.id, status: 'rejected', code: 'product_retired' }),
      expect.objectContaining({ id: unknown.id, status: 'rejected', code: 'not_found' }),
      { id: good.id, status: 'applied' },
    ]);
    expect(await stock(RETIRED)).toBe(5000);
    expect(await stock(SOAP)).toBe(0);
    // The rejection is stored too: resending it gives the same answer without trying again.
    expect((await results(staff, [retired]))[0]).toMatchObject({ code: 'product_retired' });
  });

  it('adds up sales two devices push at the same time', async () => {
    const [a, b] = await Promise.all([
      results(owner, [sale([{ productId: RICE, qty: 2000, unitPrice: 26000 }])]),
      results(staff, [sale([{ productId: RICE, qty: 3000, unitPrice: 26000 }])]),
    ]);
    expect([a[0]?.status, b[0]?.status]).toEqual(['applied', 'applied']);
    expect(await stock(RICE)).toBe(5000);
    expect(await cashOf(DAY)).toBe(130000);
  });

  it('voids a sale once: goods back, money out', async () => {
    const register = sale([{ productId: RICE, qty: 1000, unitPrice: 26000 }]);
    const payload = { saleId: register.payload.saleId, reason: 'Se equivocó de producto' };
    const [, voided, again] = await results(staff, [
      register,
      command('sale.void', payload, T + HOUR),
      command('sale.void', payload, T + 2 * HOUR),
    ]);
    expect(voided).toMatchObject({ status: 'applied' });
    expect(again).toMatchObject({ status: 'rejected', code: 'already_voided' });
    expect(await stock(RICE)).toBe(10_000);
    expect(await cashOf(DAY)).toBe(0);
  });
});

describe('who may push what', () => {
  it('keeps the assistant out of prices and the till', async () => {
    const [price, cash] = await results(staff, [
      command('product.edit', { productId: RICE, price: 100 }),
      command('cash.count', { countId: newId(), counted: 0 }),
    ]);
    expect(price).toMatchObject({ status: 'rejected', code: 'forbidden' });
    expect(cash).toMatchObject({ status: 'rejected', code: 'forbidden' });
  });

  it('refuses a push without a session, or for another device than the session’s', async () => {
    const register = sale([{ productId: RICE, qty: 1000, unitPrice: 26000 }]);
    const signedOut = await api.call('/sync/push', {
      json: { deviceId: STAFF.device, commands: [register] },
      headers: { Origin: owner.Origin },
    });
    expect(signedOut.status).toBe(401);
    expect((await push(staff, [register], OWNER.device)).status).toBe(403);
  });
});

describe('stock from facts', () => {
  it('holds whatever order the facts arrive in, as the domain counts it', async () => {
    // Pushed in this order: a sale at 12:00, the count made at 11:00, waste from 10:30.
    await results(staff, [sale([{ productId: RICE, qty: 1000, unitPrice: 26000 }], T + 2 * HOUR)]);
    await results(owner, [
      command('stock.count', { countId: newId(), productId: RICE, counted: 4000 }, T + HOUR),
    ]);
    await results(owner, [
      command('stock.waste', { productId: RICE, qty: 500, reason: 'Mojado' }, T + HOUR / 2),
    ]);
    // The waste was before the count, so the count already includes it.
    expect(await stock(RICE)).toBe(3000);

    const { results: movements } = await api.db
      .prepare('SELECT delta_milli AS delta, at FROM stock_movements WHERE product_id = ?')
      .bind(RICE)
      .all<{ delta: number; at: number }>();
    const { results: counts } = await api.db
      .prepare('SELECT counted_milli AS counted, at FROM stock_counts WHERE product_id = ?')
      .bind(RICE)
      .all<{ counted: number; at: number }>();
    const facts = stockOnHand(
      movements.map((row) => ({ delta: qty(row.delta), at: row.at })),
      counts.map((row) => ({ counted: qty(row.counted), at: row.at })),
    );
    expect(await stock(RICE)).toBe(facts);
  });

  it('receives a purchase: stock in, cost averaged, paid from the till', async () => {
    await results(staff, [
      command('purchase.register', {
        purchaseId: newId(),
        paidFrom: 'till',
        lines: [{ productId: RICE, qty: 10_000, unitCost: 300 }],
      }),
    ]);
    expect(
      await one(
        'SELECT stock_on_hand_milli AS s, average_cost_cents AS avg, last_cost_cents AS last, price_cents AS price FROM products WHERE id = ?',
        RICE,
      ),
    ).toEqual({ s: 20_000, avg: 200, last: 300, price: 26000 });
    expect(await cashOf(DAY)).toBe(-3000);
  });

  it('averages two purchases pushed at the same time as if one came after the other', async () => {
    const purchase = (unitCost: number) =>
      command('purchase.register', {
        purchaseId: newId(),
        paidFrom: 'outside',
        lines: [{ productId: RICE, qty: 10_000, unitCost }],
      });
    // 10 lb at 1.00, then 10 at 3.00 and 10 at 7.00: 3.67 a pound in either order. Read at once,
    // each would average with the 1.00 alone and the last write would win.
    await Promise.all([results(owner, [purchase(300)]), results(staff, [purchase(700)])]);
    expect(
      await one(
        'SELECT average_cost_cents AS avg, stock_on_hand_milli AS s FROM products WHERE id = ?',
        RICE,
      ),
    ).toEqual({ avg: 367, s: 30_000 });
  });
});

describe('products', () => {
  const create = (productId: string, name: string, extra: object = {}, at = T) =>
    command(
      'product.create',
      {
        productId,
        name,
        categoryId: null,
        sku: null,
        description: null,
        price: 5000,
        offer: { active: false, percent: null },
        online: true,
        unit: 'u',
        openingStock: 3000,
        cost: 3000,
        ...extra,
      },
      at,
    );

  it('creates one with its opening stock and a free slug for the store', async () => {
    const [a, b] = [newId(), newId()];
    await results(owner, [create(a, 'Café molido'), create(b, 'Café molido')]);
    const { results: rows } = await api.db
      .prepare(
        'SELECT id, slug, stock_on_hand_milli AS s FROM products WHERE id IN (?, ?) ORDER BY slug',
      )
      .bind(a, b)
      .all();
    expect(rows).toEqual([
      { id: a, slug: 'cafe-molido', s: 3000 },
      { id: b, slug: 'cafe-molido-2', s: 3000 },
    ]);
  });

  const offerOf = (id: string) =>
    one(
      'SELECT price_cents AS price, offer_price_cents AS offerPrice, offer_percent AS percent, offer_active AS active FROM products WHERE id = ?',
      id,
    );

  it('prices an offer from its percent, to the nearest peso, and follows the price', async () => {
    const id = newId();
    await results(owner, [
      create(id, 'Café', { price: 13500, offer: { active: true, percent: 10 } }),
    ]);
    expect(await offerOf(id)).toEqual({ price: 13500, offerPrice: 12200, percent: 10, active: 1 });
    await results(owner, [command('product.edit', { productId: id, price: 20000 }, T + 1)]);
    expect(await offerOf(id)).toMatchObject({ offerPrice: 18000, percent: 10 });
  });

  it('keeps the percent while the offer is off', async () => {
    const id = newId();
    await results(owner, [create(id, 'Café', { offer: { active: true, percent: 20 } })]);
    await results(owner, [
      command('product.edit', { productId: id, offer: { active: false, percent: 20 } }, T + 1),
    ]);
    expect(await offerOf(id)).toEqual({ price: 5000, offerPrice: null, percent: 20, active: 0 });
  });

  it('reads an offer price from a device before percents as its percent', async () => {
    const id = newId();
    const older = create(id, 'Café', { offerPrice: 4500 });
    delete (older.payload as { offer?: unknown }).offer;
    await results(owner, [older]);
    expect(await offerOf(id)).toEqual({ price: 5000, offerPrice: 4500, percent: 10, active: 1 });
    await results(owner, [command('product.edit', { productId: id, offerPrice: null }, T + 1)]);
    expect(await offerOf(id)).toEqual({ price: 5000, offerPrice: null, percent: 10, active: 0 });
  });

  it('refuses a SKU another product has', async () => {
    const [, second] = await results(owner, [
      create(newId(), 'Vela', { sku: 'V-1' }),
      create(newId(), 'Vela grande', { sku: 'V-1' }),
    ]);
    expect(second).toMatchObject({ status: 'rejected', code: 'sku_taken' });
  });

  it('keeps the slug the person chose and refuses one another product has', async () => {
    const [a, b] = [newId(), newId()];
    const [first, second] = await results(owner, [
      create(a, 'Café molido', { slug: 'cafe-cubano' }),
      create(b, 'Café', { slug: 'cafe-cubano' }),
    ]);
    expect(first).toMatchObject({ status: 'applied' });
    expect(second).toMatchObject({ status: 'rejected', code: 'slug_taken' });
    expect(await one('SELECT slug FROM products WHERE id = ?', a)).toEqual({ slug: 'cafe-cubano' });
  });

  it('never changes a slug once the product exists', async () => {
    const id = newId();
    await results(owner, [create(id, 'Vela', { slug: 'vela-blanca' })]);
    const [edit] = await results(owner, [
      command('product.edit', { productId: id, name: 'Vela roja', slug: 'vela-roja' }),
    ]);
    expect(edit).toMatchObject({ status: 'applied' });
    expect(await one('SELECT name, slug FROM products WHERE id = ?', id)).toEqual({
      name: 'Vela roja',
      slug: 'vela-blanca',
    });
  });

  it('refuses a slug the store could not use', async () => {
    const response = await push(owner, [create(newId(), 'Vela', { slug: 'Vela Roja' })]);
    expect(response.status).toBe(400);
  });

  it('keeps the illustration chosen for it, and its edits', async () => {
    const id = newId();
    await results(owner, [create(id, 'Vela', { artKey: 'candles' })]);
    expect(await one('SELECT art_key AS art FROM products WHERE id = ?', id)).toEqual({
      art: 'candles',
    });
    await results(owner, [command('product.edit', { productId: id, artKey: null }, T + HOUR)]);
    expect(await one('SELECT art_key AS art FROM products WHERE id = ?', id)).toEqual({
      art: null,
    });
  });

  it('merges edits field by field: a late edit changes only what nobody set after it', async () => {
    await results(owner, [
      command('product.edit', { productId: RICE, price: 28000 }, T + 2 * HOUR),
    ]);
    // Made offline at 11:00, pushed afterwards: its price is older than the one already set.
    await results(owner, [
      command('product.edit', { productId: RICE, price: 27000, name: 'Arroz blanco' }, T + HOUR),
    ]);
    expect(await one('SELECT name, price_cents AS price FROM products WHERE id = ?', RICE)).toEqual(
      {
        name: 'Arroz blanco',
        price: 28000,
      },
    );
    expect(
      await one(
        "SELECT count(*) AS n FROM price_changes WHERE product_id = ? AND reason = 'edit'",
        RICE,
      ),
    ).toEqual({ n: 1 });
  });

  it('accepts a price under the shop’s minimum margin: the ERP asked the owner first', async () => {
    await api.db.prepare('UPDATE settings SET min_margin_bp = 2000').run();
    const [edit] = await results(owner, [command('product.edit', { productId: RICE, price: 110 })]);
    expect(edit).toMatchObject({ status: 'applied' });
    expect(await one('SELECT price_cents AS price FROM products WHERE id = ?', RICE)).toEqual({
      price: 110,
    });
  });
});

describe('the till', () => {
  it('opens each day with what the one before closed with, even when facts arrive late', async () => {
    await results(staff, [sale([{ productId: RICE, qty: 1000, unitPrice: 26000 }])]);
    expect(await opening(DAY)).toBe(0);
    // A sale from the day before, pushed late: yesterday closes with it, so today opens with it.
    await results(staff, [sale([{ productId: RICE, qty: 500, unitPrice: 26000 }], T - 24 * HOUR)]);
    expect(await opening(DAY - 1)).toBe(0);
    expect(await opening(DAY)).toBe(13000);
    // Yesterday's count found less: today opens with what was counted, plus what came after.
    await results(owner, [
      command('cash.count', { countId: newId(), counted: 12000 }, T - 23 * HOUR),
      command(
        'cash.movement',
        { movementId: newId(), kind: 'deposit', amount: 1000 },
        T - 22 * HOUR,
      ),
    ]);
    expect(await opening(DAY)).toBe(13000);
    expect(
      await one('SELECT counted_cents AS counted, expected_cents AS expected FROM cash_counts'),
    ).toEqual({ counted: 12000, expected: 13000 });
  });

  it('folds the till once at a time when two devices push to it together', async () => {
    // Today's sale opens today's session; yesterday's, pushed at once, must still move its opening.
    // Different products, so only the till's version keeps the two apart.
    await Promise.all([
      results(staff, [sale([{ productId: SOAP, qty: 1000, unitPrice: 10000 }])]),
      results(owner, [sale([{ productId: RICE, qty: 500, unitPrice: 26000 }], T - 24 * HOUR)]),
    ]);
    expect(await opening(DAY)).toBe(13000);
  });
});

describe('online orders', () => {
  it('becomes a sale when picked up, at the prices it was placed at, freeing what it held', async () => {
    const orderId = newId();
    const placed = await api.call('/store/orders', {
      json: {
        id: orderId,
        customerName: 'Ana Pérez',
        customerPhone: '51234567',
        hold: 'standard',
        fulfilment: 'pickup',
        lines: [{ productId: RICE, qty: 2000 }],
      },
    });
    expect(placed.status).toBe(201);
    const [prepared, pickedUp] = await results(staff, [
      command('order.transition', { orderId, event: 'prepare' }),
      command('order.transition', { orderId, event: 'pick_up' }, T + HOUR),
    ]);
    expect([prepared?.status, pickedUp?.status]).toEqual(['applied', 'applied']);
    expect(await one('SELECT status, sale_id IS NOT NULL AS sold FROM customer_orders')).toEqual({
      status: 'picked_up',
      sold: 1,
    });
    expect(
      await one(
        'SELECT reserved_milli AS r, stock_on_hand_milli AS s FROM products WHERE id = ?',
        RICE,
      ),
    ).toEqual({
      r: 0,
      s: 8000,
    });
    expect(await one('SELECT total_cents AS total, order_id AS orderId FROM sales')).toEqual({
      total: 52000,
      orderId,
    });
    expect(await cashOf(DAY)).toBe(52000);
  });
});
