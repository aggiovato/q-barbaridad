import { PullResponse, PushResponse } from '@qb/contracts';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { RICE, seedProducts, SOAP } from '../../test/fixtures';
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

/** An hour ago: inside the first sync's window, and never in the future. */
const recently = () => Date.now() - 3_600_000;
let next = 0;
const newId = () => `019afb3c-0000-7000-8000-${(0xb00000 + ++next).toString(16).padStart(12, '0')}`;

async function pull(headers: Headers, query: string) {
  const response = await api.call(`/sync/pull?${query}`, { headers });
  expect(response.status).toBe(200);
  expect(response.headers.get('Cache-Control')).toBe('private, no-store');
  return PullResponse.parse(await response.json());
}

async function sell(headers: Headers, productId: string, at = recently()) {
  const deviceId = headers === owner ? OWNER.device : STAFF.device;
  const response = await api.call('/sync/push', {
    json: {
      deviceId,
      commands: [
        {
          id: newId(),
          type: 'sale.register',
          at,
          payload: { saleId: newId(), lines: [{ productId, qty: 1000, unitPrice: 26000 }] },
        },
      ],
    },
    headers,
  });
  expect(PushResponse.parse(await response.json()).results[0]?.status).toBe('applied');
}

describe('a first sync', () => {
  it('brings the catalogue, the settings, the users and the recent till to the owner', async () => {
    await sell(staff, RICE);
    const first = await pull(owner, '');
    expect(first.more).toBe(false);
    expect(first.cursor).toBeGreaterThan(0);
    expect(first.changes.products).toHaveLength(3);
    expect(first.changes.products?.find((p) => p.id === RICE)).toMatchObject({
      onHand: 9000,
      averageCost: 100,
      lastCost: 100,
    });
    expect(first.changes.users?.map((user) => user.role).sort()).toEqual(['owner', 'staff']);
    expect(first.changes.sales?.[0]).toMatchObject({ total: 26000, cost: 100, voided: null });
    expect(first.changes.cashDays?.[0]).toMatchObject({ opening: 0, expected: 26000 });
    expect(first.changes.settings).toMatchObject({ timeZone: 'America/Havana' });
  });

  it('keeps costs, users and the till away from the assistant', async () => {
    await sell(staff, RICE);
    const first = await pull(staff, '');
    expect(first.changes.products?.[0]).not.toHaveProperty('averageCost');
    expect(first.changes.sales?.[0]).not.toHaveProperty('cost');
    expect(first.changes).not.toHaveProperty('users');
    expect(first.changes).not.toHaveProperty('cashDays');
  });
});

describe('later syncs', () => {
  it('bring only what changed since the cursor, each row whole and current', async () => {
    const { cursor } = await pull(owner, '');
    await sell(staff, SOAP);
    const later = await pull(owner, `since=${cursor}`);
    expect(later.cursor).toBeGreaterThan(cursor);
    expect(later.changes.products?.map((p) => p.id)).toEqual([SOAP]);
    expect(later.changes.sales).toHaveLength(1);
    expect(later.changes.cashDays).toHaveLength(1);
    expect(later.changes).not.toHaveProperty('settings');
    // Nothing new: the cursor stays and nothing comes.
    expect(await pull(owner, `since=${later.cursor}`)).toEqual({
      cursor: later.cursor,
      more: false,
      changes: {},
    });
  });

  it('come a page at a time when much changed', async () => {
    const { cursor } = await pull(owner, '');
    await sell(staff, RICE);
    await sell(staff, SOAP);
    let at = cursor;
    let pages = 0;
    const products = new Set<string>();
    for (let more = true; more; pages++) {
      const page = await pull(owner, `since=${at}&limit=2`);
      for (const product of page.changes.products ?? []) products.add(product.id);
      ({ cursor: at, more } = page);
    }
    expect(pages).toBeGreaterThan(1);
    expect([...products].sort()).toEqual([RICE, SOAP].sort());
  });

  it('refuse a cursor that is not a number, and a device without a session', async () => {
    expect((await api.call('/sync/pull?since=abc', { headers: owner })).status).toBe(400);
    expect((await api.call('/sync/pull', { headers: { Origin: owner.Origin } })).status).toBe(401);
  });
});
