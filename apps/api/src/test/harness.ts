import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { getPlatformProxy } from 'wrangler';
import type { Bindings } from '../env';
import { app } from '../app';

/**
 * The API against a real local D1 (Miniflare, the engine `wrangler dev` runs), in memory, with the
 * migrations applied. `@cloudflare/vitest-pool-workers` would run the specs inside workerd, but it
 * requires Vitest 4 and the workspace runs Vitest 5; the bindings are what matter here.
 */
const here = fileURLToPath(import.meta.resolve('./'));
const migrations = join(here, '../../../../packages/db/migrations');

/** Child tables first, so deleting never trips a foreign key. */
const TABLES = [
  'change_log',
  'sync_commands',
  'auth_attempts',
  'sessions',
  'sale_voids',
  'sale_lines',
  'sales',
  'order_lines',
  'customer_orders',
  'purchase_lines',
  'purchases',
  'cash_counts',
  'cash_movements',
  'cash_sessions',
  'stock_counts',
  'stock_movements',
  'price_changes',
  'products',
  'categories',
  'devices',
  'users',
  'counters',
  'settings',
];

export async function startApi() {
  const proxy = await getPlatformProxy<Env>({
    configPath: join(here, '../../wrangler.jsonc'),
    persist: false,
  });
  // Set here, not read from a developer's `.dev.vars`, so the specs run the same everywhere.
  const env: Bindings = {
    ...proxy.env,
    PEPPER: 'test-pepper',
    ALLOWED_ORIGINS: 'http://localhost:5174',
    PUBLIC_URL: 'https://api.test',
  };
  const statements = readdirSync(migrations)
    .filter((name) => name.endsWith('.sql'))
    .sort()
    .flatMap((name) =>
      readFileSync(join(migrations, name), 'utf8').split('--> statement-breakpoint'),
    )
    .map((statement) => statement.trim())
    .filter(Boolean);
  await env.DB.batch(statements.map((statement) => env.DB.prepare(statement)));

  /** Empties every table and puts the bootstrap rows back. */
  async function reset() {
    await env.DB.batch([
      ...TABLES.map((table) => env.DB.prepare(`DELETE FROM ${table}`)),
      env.DB.prepare('INSERT INTO settings (id) VALUES (1)'),
      env.DB.prepare("INSERT INTO counters (name, value) VALUES ('order', 0), ('till', 0)"),
    ]);
  }

  async function call(path: string, init: RequestInit & { json?: unknown } = {}) {
    const { json, headers, ...rest } = init;
    const response = await app.request(
      path,
      {
        ...rest,
        ...(json !== undefined && { method: rest.method ?? 'POST', body: JSON.stringify(json) }),
        headers: { 'Content-Type': 'application/json', ...headers },
      },
      env,
    );
    return response;
  }

  return { env, db: env.DB, call, reset, stop: () => proxy.dispose() };
}

export type Api = Awaited<ReturnType<typeof startApi>>;
