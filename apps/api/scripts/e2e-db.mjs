#!/usr/bin/env node
/**
 * A fresh local database for an e2e run, migrated and holding only the demo catalogue. Wiped
 * first, so every run starts from the same shop whatever development left in the usual one.
 *
 *   node scripts/e2e-db.mjs                    store e2e: apps/store/.wrangler/e2e-state
 *   node scripts/e2e-db.mjs --erp              ERP e2e: apps/api/.wrangler/e2e-erp-state, plus
 *                                              the two e2e users and .wrangler/e2e.env (the
 *                                              PEPPER they are hashed with, the ERP's origin)
 *
 * The e2e users and their passwords are test values for this local database only (e2e/erp).
 */
import { execFileSync } from 'node:child_process';
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { catalogStatements, id, row } from './demo-catalog.mjs';
import { ITERATIONS, passwordHash } from './hash-password.mjs';

const erp = process.argv.includes('--erp');
const local = (path) => fileURLToPath(new URL(path, import.meta.url));
const state = local(erp ? '../.wrangler/e2e-erp-state' : '../../store/.wrangler/e2e-state');
const sql = local(`../.wrangler/seed-e2e${erp ? '-erp' : ''}.sql`);
const cwd = local('..');

/** The e2e API's pepper and the ERP's origin it trusts: test values, local only. */
export const E2E_PEPPER = 'e2e-pepper-local-only';
export const E2E_ERP_ORIGIN = 'http://localhost:4174';
export const E2E_USERS = [
  {
    n: 1,
    username: 'dueno',
    displayName: 'Dueño (e2e)',
    role: 'owner',
    password: 'dueno-e2e-2026',
  },
  {
    n: 2,
    username: 'dependiente',
    displayName: 'Dependiente (e2e)',
    role: 'staff',
    password: 'dependiente-e2e-2026',
  },
];

const env = { ...process.env, WRANGLER_SEND_METRICS: 'false', CI: 'true' };
const wrangler = (...args) =>
  execFileSync('pnpm', ['exec', 'wrangler', 'd1', ...args, '--local', '--persist-to', state], {
    cwd,
    env,
    stdio: ['ignore', 'ignore', 'inherit'],
  });

// A fresh checkout has no .wrangler yet: everything below writes into it.
mkdirSync(local('../.wrangler'), { recursive: true });

const now = Date.now();
const statements = catalogStatements(now);
if (erp) {
  for (const user of E2E_USERS) {
    const salt = Buffer.from(`qb-e2e-salt-${user.n}`).toString('base64');
    const hash = await passwordHash(user.password, salt, ITERATIONS, E2E_PEPPER);
    statements.push(
      `INSERT INTO users (id, username, display_name, role, password_hash, password_salt, iterations, created_at) VALUES ${row(
        [id('aa', user.n), user.username, user.displayName, user.role, hash, salt, ITERATIONS, now],
      )};`,
    );
  }
  writeFileSync(
    local('../.wrangler/e2e.env'),
    `PEPPER=${E2E_PEPPER}\nALLOWED_ORIGINS=${E2E_ERP_ORIGIN}\nPUBLIC_URL=http://localhost:8788\n`,
  );
}

rmSync(state, { recursive: true, force: true });
writeFileSync(sql, statements.join('\n'));
wrangler('migrations', 'apply', 'DB');
wrangler('execute', 'DB', '--file', sql);
console.log(`e2e database ready: ${state}`);
