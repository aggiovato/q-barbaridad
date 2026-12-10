#!/usr/bin/env node
/**
 * Prints the SQL that fills the LOCAL database with demo data: the store's demo catalogue
 * (`seed/demo-catalog.json`), its opening stock, priced delivery and all-day hold, and two users
 * to sign in to the ERP. `task dev:seed` runs it against the local D1; never against production.
 *
 * Safe to repeat: rows have fixed ids and are upserted, and stock is only set the first time, so
 * reseeding refreshes names and prices without undoing what you did in the app.
 *
 * Local sign-in (dev only, hashed with the local PEPPER from `.dev.vars`):
 *   owner  `dueno`        password `dueno-local-2026`
 *   staff  `dependiente`  password `dependiente-local-2026`
 */
import { readFileSync } from 'node:fs';
import { catalogStatements, id, row } from './demo-catalog.mjs';
import { ITERATIONS, passwordHash } from './hash-password.mjs';

const USERS = [
  {
    n: 1,
    username: 'dueno',
    displayName: 'Dueño (local)',
    role: 'owner',
    password: 'dueno-local-2026',
  },
  {
    n: 2,
    username: 'dependiente',
    displayName: 'Dependiente (local)',
    role: 'staff',
    password: 'dependiente-local-2026',
  },
];

const vars = readFileSync(new URL('../.dev.vars', import.meta.url), 'utf8');
const pepper = /^PEPPER=(.+)$/m.exec(vars)?.[1];
if (!pepper) {
  console.error('No PEPPER in apps/api/.dev.vars: run `task setup` first.');
  process.exit(1);
}

const now = Date.now();
const out = [];

for (const user of USERS) {
  const salt = Buffer.from(`qb-local-salt-${user.n}`).toString('base64');
  const hash = await passwordHash(user.password, salt, ITERATIONS, pepper);
  out.push(
    `INSERT INTO users (id, username, display_name, role, password_hash, password_salt, iterations, created_at) VALUES ${row(
      [id('aa', user.n), user.username, user.displayName, user.role, hash, salt, ITERATIONS, now],
    )} ON CONFLICT(id) DO UPDATE SET password_hash = excluded.password_hash, password_salt = excluded.password_salt, display_name = excluded.display_name, role = excluded.role, disabled_at = NULL;`,
  );
}

out.push(...catalogStatements(now));

// Local only: price the options the owner has yet to price, so every store flow can be tried.
out.push('UPDATE settings SET full_day_fee_cents = 5000, delivery_fee_cents = 15000 WHERE id = 1;');

console.log(out.join('\n'));
