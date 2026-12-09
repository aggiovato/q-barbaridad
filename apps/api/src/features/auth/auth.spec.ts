import { deriveLoginKey, LOGIN_ITERATIONS, LoginChallenge, Me } from '@qb/contracts';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { passwordHash } from '../../../scripts/hash-password.mjs';
import { startApi, type Api } from '../../test/harness';

let api: Api;
const DEVICE = '019afb3c-7d10-7a2b-9c3d-4e5f60718293';
const SALT = 'c2FsdC1mb3ItdGVzdHMhIQ==';
const PASSWORD = 'mango-con-sal-2026';
const ORIGIN = { Origin: 'http://localhost:5174' };

beforeAll(async () => {
  api = await startApi();
});
afterAll(() => api.stop());

beforeEach(async () => {
  await api.reset();
  // Made with the script the owner uses, so the script and the ERP's derivation stay in step.
  const hash = await passwordHash(PASSWORD, SALT, LOGIN_ITERATIONS, api.env.PEPPER);
  await api.db
    .prepare(
      `INSERT INTO users (id, username, display_name, role, password_hash, password_salt, iterations, created_at)
       VALUES ('019afb3c-0000-7000-8000-000000000001', 'dueno', 'Dueño', 'owner', ?, ?, ?, 0)`,
    )
    .bind(hash, SALT, LOGIN_ITERATIONS)
    .run();
});

async function challengeFor(username: string) {
  const response = await api.call('/auth/challenge', { json: { username }, headers: ORIGIN });
  return LoginChallenge.parse(await response.json());
}

async function login(password = PASSWORD, username = 'Dueno') {
  const key = await deriveLoginKey(password, await challengeFor(username));
  return api.call('/auth/login', {
    json: { username, key, deviceId: DEVICE, deviceLabel: 'Mostrador' },
    headers: ORIGIN,
  });
}

const cookieOf = (response: Response) => response.headers.get('Set-Cookie')?.split(';')[0] ?? '';

describe('the ERP origin', () => {
  it('passes the browser preflight, so the ERP can send JSON with its cookie', async () => {
    const response = await api.call('/auth/challenge', {
      method: 'OPTIONS',
      headers: {
        ...ORIGIN,
        'Access-Control-Request-Method': 'POST',
        'Access-Control-Request-Headers': 'content-type',
      },
    });
    expect(response.status).toBe(204);
    expect(response.headers.get('Access-Control-Allow-Origin')).toBe(ORIGIN.Origin);
    expect(response.headers.get('Access-Control-Allow-Credentials')).toBe('true');
  });
});

describe('sign-in', () => {
  it('gives the salt to derive with, and a stable one for usernames that do not exist', async () => {
    expect(await challengeFor('dueno')).toEqual({ salt: SALT, iterations: LOGIN_ITERATIONS });
    const ghost = await challengeFor('nadie');
    expect(await challengeFor('nadie')).toEqual(ghost);
    expect(ghost.salt).not.toBe(SALT);
  });

  it('opens a session with an HttpOnly cookie and closes it on logout', async () => {
    const response = await login();
    expect(response.status).toBe(200);
    expect(Me.parse(await response.json())).toMatchObject({ username: 'dueno', role: 'owner' });
    const header = response.headers.get('Set-Cookie') ?? '';
    expect(header).toMatch(/HttpOnly/);
    expect(header).toMatch(/SameSite=Strict/);
    const cookie = { Cookie: cookieOf(response), ...ORIGIN };

    expect((await api.call('/auth/me', { headers: cookie })).status).toBe(200);
    expect((await api.call('/auth/logout', { method: 'POST', headers: cookie })).status).toBe(204);
    expect((await api.call('/auth/me', { headers: cookie })).status).toBe(401);
  });

  it('refuses a wrong password, then everyone for that user after five tries', async () => {
    for (let i = 0; i < 5; i++) {
      const response = await login('otra-clave-cualquiera');
      expect(response.status).toBe(401);
      expect(await response.json()).toEqual({ code: 'wrong_credentials' });
    }
    const blocked = await login();
    expect(blocked.status).toBe(429);
    expect(await blocked.json()).toEqual({ code: 'too_many_attempts', retryAfterSeconds: 900 });
  });

  it('answers only the ERP origins', async () => {
    const response = await api.call('/auth/challenge', {
      json: { username: 'dueno' },
      headers: {
        Origin: 'https://evil.example',
        'Content-Type': 'application/x-www-form-urlencoded',
      },
    });
    expect(response.status).toBe(403);
  });
});
