#!/usr/bin/env node
/**
 * A fresh local database for the store's e2e: migrated, holding only the demo catalogue, in
 * `apps/store/.wrangler/e2e-state` (the store's preview reads it through QB_STATE). Wiped first, so
 * every run starts from the same shop whatever development left in the usual local database.
 */
import { execFileSync } from 'node:child_process';
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { catalogStatements } from './demo-catalog.mjs';

const state = fileURLToPath(new URL('../../store/.wrangler/e2e-state', import.meta.url));
const sql = fileURLToPath(new URL('../.wrangler/seed-e2e.sql', import.meta.url));
const cwd = fileURLToPath(new URL('..', import.meta.url));
const env = { ...process.env, WRANGLER_SEND_METRICS: 'false', CI: 'true' };
const wrangler = (...args) =>
  execFileSync('pnpm', ['exec', 'wrangler', 'd1', ...args, '--local', '--persist-to', state], {
    cwd,
    env,
    stdio: ['ignore', 'ignore', 'inherit'],
  });

rmSync(state, { recursive: true, force: true });
mkdirSync(new URL('../.wrangler', import.meta.url), { recursive: true });
writeFileSync(sql, catalogStatements(Date.now()).join('\n'));
wrangler('migrations', 'apply', 'DB');
wrangler('execute', 'DB', '--file', sql);
console.log(`e2e database ready: ${state}`);
