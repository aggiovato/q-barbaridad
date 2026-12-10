// @vitest-environment happy-dom
import 'fake-indexeddb/auto';
import { PullResponse } from '@qb/contracts';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { db, readMeta, wipeLocalData, writeMeta } from '../../db/database';
import { fakeApi, id, ME, PRODUCT, type FakeRequest, type FakeReply } from '../../test/fake-api';
import { applyPull } from './apply-pull';
import { recordCommand } from './outbox';
import { syncNow } from './sync-engine';
import { getSyncState, setSyncState } from './sync-store';

const sale = (n: number) => ({
  saleId: id(500 + n),
  lines: [{ productId: PRODUCT.id, qty: 1000, unitPrice: 26000 }],
});

/** A server that applies every command and pulls `PRODUCT`, as a snapshot or after a cursor. */
const server =
  (overrides: (request: FakeRequest) => FakeReply | undefined = () => undefined) =>
  (request: FakeRequest): FakeReply => {
    const override = overrides(request);
    if (override) return override;
    if (request.path === '/sync/push') {
      const { commands } = request.body as { commands: { id: string }[] };
      return {
        status: 200,
        json: { results: commands.map((command) => ({ id: command.id, status: 'applied' })) },
      };
    }
    return { status: 200, json: { cursor: 7, more: false, changes: { products: [PRODUCT] } } };
  };

beforeEach(async () => {
  await wipeLocalData();
  await writeMeta('session', ME);
  setSyncState({ phase: 'idle', lastSyncAt: undefined });
});
afterEach(() => {
  vi.unstubAllGlobals();
});

describe('sync', () => {
  it('sends what was recorded, then brings down a first snapshot', async () => {
    const api = fakeApi(server());
    await db.transaction('rw', db.outbox, () => recordCommand('sale.register', sale(1)));
    await syncNow();
    expect(api.paths()).toEqual(['POST /sync/push', 'GET /sync/pull']);
    expect(api.requests[1]?.query.has('since')).toBe(false);
    expect(await db.outbox.count()).toBe(0);
    expect(await db.products.get(PRODUCT.id)).toMatchObject({ name: 'Arroz', onHand: 40000 });
    expect(await readMeta('cursor')).toBe(7);
    expect(getSyncState()).toMatchObject({ phase: 'idle', lastSyncAt: expect.any(Number) });
  });

  it('pulls from its cursor, a page at a time', async () => {
    await writeMeta('cursor', 3);
    const api = fakeApi(
      server((request) =>
        request.query.get('since') === '3'
          ? { status: 200, json: { cursor: 5, more: true, changes: {} } }
          : undefined,
      ),
    );
    await syncNow();
    expect(api.requests.map((request) => request.query.get('since'))).toEqual(['3', '5']);
    expect(await readMeta('cursor')).toBe(7);
  });

  it("keeps the day's best sellers and says which day it holds", async () => {
    await writeMeta('cursor', 3);
    const topSellers = { day: 20261209, productIds: [PRODUCT.id] };
    const api = fakeApi(
      server((request) =>
        request.query.get('since') === '3'
          ? { status: 200, json: { cursor: 5, more: true, changes: {}, topSellers } }
          : undefined,
      ),
    );
    await syncNow();
    expect(api.requests.map((request) => request.query.get('ranked'))).toEqual([null, '20261209']);
    expect(await readMeta('topSellers')).toEqual(topSellers);
  });

  it('keeps everything and says so when the server cannot be reached', async () => {
    fakeApi(() => 'offline');
    await db.transaction('rw', db.outbox, () => recordCommand('sale.register', sale(1)));
    await syncNow();
    expect(getSyncState().phase).toBe('offline');
    expect(await db.outbox.count()).toBe(1);
  });

  it('keeps a refused command aside and rebuilds the copy from a snapshot', async () => {
    await writeMeta('cursor', 3);
    const api = fakeApi(
      server((request) => {
        if (request.path !== '/sync/push') return undefined;
        const { commands } = request.body as { commands: { id: string }[] };
        return {
          status: 200,
          json: {
            results: commands.map((command) => ({
              id: command.id,
              status: 'rejected',
              code: 'product_retired',
              message: 'Retired products are not sold',
            })),
          },
        };
      }),
    );
    const command = await db.transaction('rw', db.outbox, () =>
      recordCommand('sale.register', sale(1)),
    );
    await syncNow();
    expect(await db.rejected.get(command.id)).toMatchObject({ code: 'product_retired' });
    expect(await db.outbox.count()).toBe(0);
    expect(api.requests[1]?.query.has('since')).toBe(false);
  });

  it('stops when the session ended, keeping what waits', async () => {
    fakeApi(() => ({ status: 401, json: { code: 'signed_out' } }));
    await db.transaction('rw', db.outbox, () => recordCommand('sale.register', sale(1)));
    await syncNow();
    expect(getSyncState().phase).toBe('signed_out');
    expect(await db.outbox.count()).toBe(1);
  });

  it('never lets a pull hide a change still waiting to be sent', async () => {
    await db.transaction('rw', db.outbox, () => recordCommand('sale.register', sale(1)));
    const pull = PullResponse.parse({ cursor: 9, more: false, changes: { products: [PRODUCT] } });
    const applied = await applyPull(pull, false);
    expect(applied).toBe(false);
    expect(await db.products.count()).toBe(0);
  });

  it('refuses to record a command the contract would reject', async () => {
    await expect(
      db.transaction('rw', db.outbox, () =>
        recordCommand('sale.register', { saleId: id(9), lines: [] }),
      ),
    ).rejects.toThrow();
    expect(await db.outbox.count()).toBe(0);
  });
});
