/**
 * The demo catalogue as SQL statements, shared by the local seed (`seed-dev.mjs`) and the
 * production one (`seed-demo.mjs`): the categories and products of `seed/demo-catalog.json`,
 * each product's opening stock as a movement, and a change-log entry per row so devices that
 * already synced pull them.
 *
 * Every row has a fixed id under one prefix (`DEMO_ID_PREFIX`), so a reseed updates the same
 * rows and the demo can be found and removed before the shop starts using the system for real.
 */
import { readFileSync } from 'node:fs';

export const DEMO_ID_PREFIX = '019b0000-0000-7000-8000-';

/** Fixed UUID v7-shaped ids: `kind` is two letters (`ca` category, `bb` product, …). */
export const id = (kind, n) => `${DEMO_ID_PREFIX}${kind}${String(n).padStart(10, '0')}`;

export const sql = (value) =>
  value === null || value === undefined
    ? 'NULL'
    : typeof value === 'number' || typeof value === 'boolean'
      ? String(Number(value))
      : `'${String(value).replaceAll("'", "''")}'`;

export const row = (values) => `(${values.map(sql).join(', ')})`;

/** Statements that upsert the demo catalogue; stock is set only the first time. */
export const catalogStatements = (now) => {
  const { categories, products } = JSON.parse(
    readFileSync(new URL('../seed/demo-catalog.json', import.meta.url), 'utf8'),
  );
  const categoryId = new Map(categories.map((category, i) => [category.slug, id('ca', i + 1)]));
  const changed = (entity, entityId) =>
    `INSERT INTO change_log (entity, entity_id, at) VALUES ${row([entity, entityId, now])};`;
  const out = [];

  for (const category of categories) {
    out.push(
      `INSERT INTO categories (id, name, slug, sort) VALUES ${row([categoryId.get(category.slug), category.name, category.slug, category.sort])} ON CONFLICT(id) DO UPDATE SET name = excluded.name, sort = excluded.sort;`,
      changed('category', categoryId.get(category.slug)),
    );
  }

  for (const [i, product] of products.entries()) {
    const productId = id('bb', i + 1);
    const cost = product.costPesos * 100;
    const stockMilli = product.stock * 1000;
    out.push(
      `INSERT INTO products (id, name, slug, category_id, unit, description, art_key, average_cost_cents, last_cost_cents, price_cents, offer_price_cents, offer_percent, offer_active, stock_on_hand_milli, created_at, updated_at) VALUES ${row(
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
          // The percent the demo's offer price stands for, as migration 0004 reads it.
          product.offerPricePesos === null
            ? null
            : Math.round((1 - product.offerPricePesos / product.pricePesos) * 100),
          product.offerPricePesos === null ? 0 : 1,
          stockMilli,
          now,
          now,
        ],
      )} ON CONFLICT(id) DO UPDATE SET name = excluded.name, category_id = excluded.category_id, description = excluded.description, art_key = excluded.art_key, price_cents = excluded.price_cents, offer_price_cents = excluded.offer_price_cents, offer_percent = excluded.offer_percent, offer_active = excluded.offer_active, updated_at = excluded.updated_at;`,
    );
    // The opening stock as a fact, written once: the projection above matches it.
    if (stockMilli > 0) {
      out.push(
        `INSERT OR IGNORE INTO stock_movements (id, product_id, delta_milli, reason, note, at) VALUES ${row([id('cc', i + 1), productId, stockMilli, 'opening', 'Demo', now])};`,
      );
    }
    out.push(changed('product', productId));
  }
  return out;
};
