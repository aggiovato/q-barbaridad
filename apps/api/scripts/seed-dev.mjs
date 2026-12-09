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

/** Fixed UUID v7-shaped ids, so a reseed updates the same rows. */
const id = (kind, n) => `019b0000-0000-7000-8000-${kind}${String(n).padStart(10, '0')}`;
const sql = (value) =>
  value === null || value === undefined
    ? 'NULL'
    : typeof value === 'number' || typeof value === 'boolean'
      ? String(Number(value))
      : `'${String(value).replaceAll("'", "''")}'`;
const row = (values) => `(${values.map(sql).join(', ')})`;

const vars = readFileSync(new URL('../.dev.vars', import.meta.url), 'utf8');
const pepper = /^PEPPER=(.+)$/m.exec(vars)?.[1];
if (!pepper) {
  console.error('No PEPPER in apps/api/.dev.vars: run `task setup` first.');
  process.exit(1);
}

const { categories, products } = JSON.parse(
  readFileSync(new URL('../seed/demo-catalog.json', import.meta.url), 'utf8'),
);
const categoryId = new Map(categories.map((category, i) => [category.slug, id('ca', i + 1)]));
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

for (const category of categories) {
  out.push(
    `INSERT INTO categories (id, name, slug, sort) VALUES ${row([categoryId.get(category.slug), category.name, category.slug, category.sort])} ON CONFLICT(id) DO UPDATE SET name = excluded.name, sort = excluded.sort;`,
  );
}

for (const [i, product] of products.entries()) {
  const productId = id('bb', i + 1);
  const cost = product.costPesos * 100;
  const stockMilli = product.stock * 1000;
  out.push(
    `INSERT INTO products (id, name, slug, category_id, unit, description, art_key, average_cost_cents, last_cost_cents, price_cents, offer_price_cents, stock_on_hand_milli, created_at, updated_at) VALUES ${row(
      [
        productId,
        product.name,
        product.slug,
        categoryId.get(product.category),
        product.unit,
        product.description,
        product.artKey,
        cost,
        cost,
        product.pricePesos * 100,
        product.offerPricePesos === null ? null : product.offerPricePesos * 100,
        stockMilli,
        now,
        now,
      ],
    )} ON CONFLICT(id) DO UPDATE SET name = excluded.name, category_id = excluded.category_id, description = excluded.description, art_key = excluded.art_key, price_cents = excluded.price_cents, offer_price_cents = excluded.offer_price_cents, updated_at = excluded.updated_at;`,
  );
  // The opening stock as a fact, written once: the projection above matches it.
  if (stockMilli > 0) {
    out.push(
      `INSERT OR IGNORE INTO stock_movements (id, product_id, delta_milli, reason, note, at) VALUES ${row([id('cc', i + 1), productId, stockMilli, 'opening', 'Demo', now])};`,
    );
  }
}

// Local only: price the options the owner has yet to price, so every store flow can be tried.
out.push('UPDATE settings SET full_day_fee_cents = 5000, delivery_fee_cents = 15000 WHERE id = 1;');

console.log(out.join('\n'));
