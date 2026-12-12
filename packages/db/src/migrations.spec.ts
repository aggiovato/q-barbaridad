import { readdirSync, readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { beforeEach, describe, expect, it } from 'vitest';

// The migrations as D1 runs them, on Node's built-in SQLite (same engine family), so the CHECKs
// and unique indexes are proven where they matter: in the database, not only in TypeScript.
const dir = new URL('../migrations/', import.meta.url);
const files = readdirSync(dir)
  .filter((name) => name.endsWith('.sql'))
  .sort();

let db: DatabaseSync;

beforeEach(() => {
  db = new DatabaseSync(':memory:');
  db.exec('PRAGMA foreign_keys = ON');
  for (const file of files) {
    for (const statement of readFileSync(new URL(file, dir), 'utf8').split(
      '--> statement-breakpoint',
    )) {
      if (statement.trim()) db.exec(statement);
    }
  }
  db.exec(`
    INSERT INTO users (id, username, display_name, role, password_hash, password_salt, iterations, created_at)
      VALUES ('u1', 'dueno', 'Dueño', 'owner', 'h', 's', 600000, 0);
    INSERT INTO products (id, name, slug, unit, average_cost_cents, last_cost_cents, price_cents, created_at, updated_at)
      VALUES ('p1', 'Arroz', 'arroz', 'lb', 200, 200, 260, 0, 0);
    INSERT INTO devices (id, label, first_seen_at) VALUES ('d1', 'Mostrador', 0);
    INSERT INTO cash_sessions (business_day, opening_balance_cents, opened_at)
      VALUES (20261209, 0, 0);
  `);
});

const run = (sql: string) => () => db.exec(sql);

describe('migrations', () => {
  it('create the settings row and the order and till counters', () => {
    expect(db.prepare('SELECT name, value FROM counters ORDER BY name').all()).toEqual([
      { name: 'order', value: 0 },
      { name: 'till', value: 0 },
    ]);
    expect(db.prepare('SELECT id, time_zone, order_hold_minutes FROM settings').all()).toEqual([
      { id: 1, time_zone: 'America/Havana', order_hold_minutes: 180 },
    ]);
    expect(run('INSERT INTO settings (id) VALUES (2)')).toThrow(/settings_single_row/);
    expect(
      db
        .prepare("UPDATE counters SET value = value + 1 WHERE name = 'order' RETURNING value")
        .get(),
    ).toEqual({ value: 1 });
  });

  it('start every product with no field edited yet', () => {
    expect(db.prepare('SELECT field_times FROM products').get()).toEqual({ field_times: '{}' });
  });

  it('start every product with its offer off and no percent', () => {
    expect(db.prepare('SELECT offer_percent, offer_active FROM products').get()).toEqual({
      offer_percent: null,
      offer_active: 0,
    });
  });

  it('turn an older offer price into the percent it stood for', () => {
    const offer = readFileSync(
      new URL(
        files.find((f) => f.includes('offer_percent'))!,
        dir,
      ),
      'utf8',
    );
    const update = offer.slice(offer.indexOf('UPDATE'));
    db.exec(`UPDATE products SET offer_price_cents = 234 WHERE id = 'p1'`);
    db.exec(update);
    expect(db.prepare('SELECT offer_percent, offer_active FROM products').get()).toEqual({
      offer_percent: 10,
      offer_active: 1,
    });
  });

  it('refuse values the domain does not know', () => {
    expect(run("UPDATE products SET unit = 'oz' WHERE id = 'p1'")).toThrow(/products_unit/);
    expect(run("UPDATE products SET lifecycle = 'sold_out' WHERE id = 'p1'")).toThrow(
      /products_lifecycle/,
    );
    expect(run("UPDATE products SET price_cents = -1 WHERE id = 'p1'")).toThrow(/products_money/);
    expect(run("UPDATE users SET role = 'guest'")).toThrow(/users_role/);
  });

  it('keep stock movements and cash movements meaningful', () => {
    expect(
      run(
        "INSERT INTO stock_movements (id, product_id, delta_milli, reason, at) VALUES ('m1', 'p1', 0, 'waste', 0)",
      ),
    ).toThrow(/stock_movements_delta/);
    expect(
      run(
        "INSERT INTO stock_movements (id, product_id, delta_milli, reason, at) VALUES ('m1', 'p1', 1000, 'gift', 0)",
      ),
    ).toThrow(/stock_movements_reason/);
    expect(
      run(
        "INSERT INTO cash_movements (id, business_day, kind, amount_cents, at) VALUES ('k1', 20261209, 'withdrawal', -500, 0)",
      ),
    ).toThrow(/cash_movements_reason/);
    expect(
      run(
        "INSERT INTO cash_movements (id, business_day, kind, amount_cents, reason, at) VALUES ('k1', 20261209, 'withdrawal', -500, 'luz', 0)",
      ),
    ).not.toThrow();
    expect(
      run(
        'INSERT INTO cash_sessions (business_day, opening_balance_cents, opened_at) VALUES (20261209, 0, 0)',
      ),
    ).toThrow(/UNIQUE/);
  });

  it('hang every sale and cash movement on the day, which two devices name alike', () => {
    expect(
      run(
        "INSERT INTO sales (id, sold_at, business_day, total_cents, cost_cents, by_user, device_id) VALUES ('s9', 0, 20261210, 1, 1, 'u1', 'd1')",
      ),
    ).toThrow(/FOREIGN KEY/);
    expect(
      run(
        "INSERT INTO stock_counts (id, product_id, counted_milli, at, by_user, device_id) VALUES ('n1', 'p1', -1, 0, 'u1', 'd1')",
      ),
    ).toThrow(/stock_counts_counted/);
    expect(
      run(
        "INSERT INTO stock_movements (id, product_id, delta_milli, reason, at, device_id) VALUES ('m2', 'p1', 1000, 'purchase', 0, 'unknown')",
      ),
    ).toThrow(/FOREIGN KEY/);
  });

  it('void a sale once, with a reason', () => {
    db.exec(`
      INSERT INTO sales (id, sold_at, business_day, total_cents, cost_cents, by_user, device_id)
        VALUES ('s1', 0, 20261209, 260, 200, 'u1', 'd1');
    `);
    const voidSale = (id: string, reason: string) =>
      run(
        `INSERT INTO sale_voids (id, sale_id, reason, at, by_user, device_id) VALUES ('${id}', 's1', '${reason}', 0, 'u1', 'd1')`,
      );
    expect(voidSale('v0', '  ')).toThrow(/sale_voids_reason/);
    expect(voidSale('v1', 'cobro equivocado')).not.toThrow();
    expect(voidSale('v2', 'otra vez')).toThrow(/UNIQUE/);
  });

  it('keep an order total equal to its parts and a delivery with an address', () => {
    const order = (
      id: string,
      seq: number,
      fulfilment: string,
      address: string | null,
      total: number,
    ) =>
      run(`INSERT INTO customer_orders (id, code, seq, lookup_secret, hold, fulfilment, customer_name, customer_phone,
             delivery_address, goods_cents, delivery_fee_cents, total_cents, created_at, expires_at)
           VALUES ('${id}', 'QB_000${seq}AA', ${seq}, 'x', 'standard', '${fulfilment}', 'Ana', '51234567',
             ${address === null ? 'NULL' : `'${address}'`}, 1000, ${fulfilment === 'delivery' ? 300 : 0}, ${total}, 0, 0)`);
    expect(order('o1', 1, 'pickup', null, 1000)).not.toThrow();
    expect(order('o2', 2, 'delivery', null, 1300)).toThrow(/customer_orders_address/);
    expect(order('o3', 3, 'delivery', 'Calle 23', 1200)).toThrow(/customer_orders_total/);
    expect(order('o4', 4, 'delivery', 'Calle 23', 1300)).not.toThrow();
    expect(order('o5', 1, 'pickup', null, 1000)).toThrow(/UNIQUE/);
  });
});
