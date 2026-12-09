#!/usr/bin/env node
/**
 * Creates `apps/api/.dev.vars` (gitignored) with a random local PEPPER, once. Run by `task setup`;
 * an existing file is left alone, so local users keep working. Production's pepper is a separate
 * secret (`wrangler secret put PEPPER`) and never lives here.
 */
import { existsSync, writeFileSync } from 'node:fs';

const file = new URL('../.dev.vars', import.meta.url);

if (existsSync(file)) {
  console.log('.dev.vars already exists: kept.');
} else {
  const pepper = Buffer.from(crypto.getRandomValues(new Uint8Array(32))).toString('base64');
  writeFileSync(
    file,
    `# Local secrets for \`wrangler dev\` (never committed).\nPEPPER=${pepper}\n`,
  );
  console.log('.dev.vars created with a new local PEPPER.');
}
