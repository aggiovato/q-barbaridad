// @vitest-environment happy-dom
import 'fake-indexeddb/auto';
import { LOGIN_ITERATIONS } from '@qb/contracts';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { db, readMeta, wipeLocalData, writeMeta } from '../../db/database';
import { recordCommand } from '../sync/outbox';
import { fakeApi, id, ME, PRODUCT, type FakeRequest, type FakeReply } from '../../test/fake-api';
import { signIn } from './actions/sign-in';
import { signOut } from './actions/sign-out';
import { getSession, loadSession } from './auth-store';

const SALT = 'c2FsdC1mb3ItdGVzdHMhIQ==';
const STAFF = { id: id(2), username: 'dependiente', displayName: 'Dependiente', role: 'staff' };

/** A server where `password` signs in as `who`. */
const server =
  (who: object, password = 'mango-con-sal-2026') =>
  (request: FakeRequest): FakeReply => {
    if (request.path === '/auth/challenge') {
      return { status: 200, json: { salt: SALT, iterations: LOGIN_ITERATIONS } };
    }
    if (request.path === '/auth/login') {
      return (request.body as { key: string }).key === expectedKey(password)
        ? { status: 200, json: who }
        : { status: 401, json: { code: 'wrong_credentials' } };
    }
    if (request.path === '/auth/logout') return { status: 204 };
    return { status: 404, json: { code: 'not_found' } };
  };

// PBKDF2 at 600 000 rounds is slow on purpose: derive the right key once for the whole spec.
let rightKey = '';
const expectedKey = (password: string) => (password === 'mango-con-sal-2026' ? rightKey : '');

beforeEach(async () => {
  if (!rightKey) {
    const { deriveLoginKey } = await import('@qb/contracts');
    rightKey = await deriveLoginKey('mango-con-sal-2026', {
      salt: SALT,
      iterations: LOGIN_ITERATIONS,
    });
  }
  await wipeLocalData();
  await loadSession();
});
afterEach(() => {
  vi.unstubAllGlobals();
});

const someoneLeftChanges = async () => {
  await writeMeta('session', ME);
  await db.products.put({ ...PRODUCT } as never);
  await db.transaction('rw', db.outbox, () =>
    recordCommand('stock.waste', { productId: PRODUCT.id, qty: 1000, reason: 'Mojado' }),
  );
};

describe('signing in', () => {
  it('derives the key on the device, never sending the password, and keeps the session', async () => {
    const api = fakeApi(server(ME));
    expect(await signIn('dueno', 'mango-con-sal-2026')).toEqual({ ok: true });
    expect(api.paths()).toEqual(['POST /auth/challenge', 'POST /auth/login']);
    expect(JSON.stringify(api.requests)).not.toContain('mango-con-sal-2026');
    expect(getSession()).toEqual({ status: 'signed_in', me: ME });
    expect(await readMeta('session')).toEqual(ME);
  }, 20_000);

  it('says why when it does not go through', async () => {
    fakeApi(server(ME));
    expect(await signIn('dueno', 'otra')).toEqual({ ok: false, reason: 'wrong_credentials' });
    fakeApi(() => 'offline');
    expect(await signIn('dueno', 'mango-con-sal-2026')).toEqual({ ok: false, reason: 'offline' });
    expect(getSession().status).toBe('signed_out');
  }, 20_000);

  it('will not hand someone else’s unsent changes to a new person', async () => {
    await someoneLeftChanges();
    fakeApi(server(STAFF));
    expect(await signIn('dependiente', 'mango-con-sal-2026')).toEqual({
      ok: false,
      reason: 'pending_from_other',
      name: 'Dueño',
      pending: 1,
    });
    expect(await db.outbox.count()).toBe(1);
  }, 20_000);

  it('gives a new person an empty copy, and the same person back their own', async () => {
    await someoneLeftChanges();
    fakeApi(server(ME));
    expect(await signIn('dueno', 'mango-con-sal-2026')).toEqual({ ok: true });
    expect(await db.outbox.count()).toBe(1);

    await db.outbox.clear();
    fakeApi(server(STAFF));
    expect(await signIn('dependiente', 'mango-con-sal-2026')).toEqual({ ok: true });
    expect(await db.products.count()).toBe(0);
    expect(await readMeta('session')).toEqual(STAFF);
  }, 30_000);
});

describe('signing out', () => {
  it('waits while changes are unsent', async () => {
    await someoneLeftChanges();
    expect(await signOut()).toEqual({ ok: false, pending: 1 });
    expect(await db.products.count()).toBe(1);
  });

  it('empties the device, even offline', async () => {
    await writeMeta('session', ME);
    await db.products.put({ ...PRODUCT } as never);
    await loadSession();
    fakeApi(() => 'offline');
    expect(await signOut()).toEqual({ ok: true });
    expect(await db.products.count()).toBe(0);
    expect(await readMeta('session')).toBeUndefined();
    expect(getSession().status).toBe('signed_out');
  });
});
