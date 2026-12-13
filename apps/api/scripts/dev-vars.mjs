#!/usr/bin/env node
/**
 * Keeps `apps/api/.dev.vars` (gitignored) ready for `wrangler dev`: adds any variable it lacks and
 * never changes one already there, so local users keep working. Run by `task setup`.
 * - PEPPER: a random local one. Production's is a separate secret (`wrangler secret put PEPPER`)
 *   and never lives here.
 * - ALLOWED_ORIGINS: the ERP's local origins (dev server and preview); production has none until
 *   the ERP is deployed.
 * - PUBLIC_URL: where `wrangler dev` answers, the base of local photo addresses.
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';

const file = new URL('../.dev.vars', import.meta.url);
const DEFAULTS = {
  PEPPER: () => Buffer.from(crypto.getRandomValues(new Uint8Array(32))).toString('base64'),
  ALLOWED_ORIGINS: () => 'http://localhost:5174,http://localhost:4174',
  PUBLIC_URL: () => 'http://localhost:8787',
};

const current = existsSync(file)
  ? readFileSync(file, 'utf8')
  : '# Local variables for `wrangler dev` (never committed).\n';
const missing = Object.keys(DEFAULTS).filter((name) => !new RegExp(`^${name}=`, 'm').test(current));

if (missing.length === 0) {
  console.log('.dev.vars is complete: kept.');
} else {
  const lines = missing.map((name) => `${name}=${DEFAULTS[name]()}`).join('\n');
  writeFileSync(file, `${current.replace(/\n?$/, '\n')}${lines}\n`);
  console.log(`.dev.vars: added ${missing.join(', ')}.`);
}
