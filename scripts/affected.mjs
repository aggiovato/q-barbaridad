#!/usr/bin/env node
/**
 * Which apps a change touches, for CI: `node scripts/affected.mjs <base-ref>` prints `store=…`,
 * `erp=…` and `api=…` (true/false), one per line, ready for $GITHUB_OUTPUT. Without a base (a first push) or
 * with one git cannot diff against, everything runs.
 *
 *   apps/store, e2e/, playwright.config.ts → store
 *   apps/erp, e2e/erp/, playwright.erp.config.ts → erp
 *   apps/api                               → api, store and erp (both e2e run the API)
 *   packages/* (ui, domain…)               → every app, which import them
 *   documentation (*.md, .claude/, .impeccable/, docs/) → neither
 *   anything else (lockfile, root configs, scripts/, .github/) → all
 */
import { execFileSync } from 'node:child_process';

const base = process.argv[2];
const ALL = { store: true, erp: true, api: true };

function changedFiles() {
  if (!base || /^0+$/.test(base)) return null;
  try {
    return execFileSync('git', ['diff', '--name-only', `${base}...HEAD`], { encoding: 'utf8' })
      .split('\n')
      .filter(Boolean);
  } catch {
    return null;
  }
}

const isDocs = (file) =>
  file.endsWith('.md') ||
  // portfolio/: what the portfolio shows, read only when an app is released.
  /^(docs|\.claude|\.impeccable|portfolio)\//.test(file) ||
  /\/\.impeccable\//.test(file);

function affected(files) {
  if (!files) return ALL;
  const result = { store: false, erp: false, api: false };
  for (const file of files) {
    if (isDocs(file)) continue;
    if (
      file.startsWith('apps/erp/') ||
      file.startsWith('e2e/erp/') ||
      file === 'playwright.erp.config.ts'
    )
      result.erp = true;
    else if (
      file.startsWith('apps/store/') ||
      file.startsWith('e2e/') ||
      file === 'playwright.config.ts'
    )
      result.store = true;
    else if (file.startsWith('apps/api/')) {
      // The store reads the API through its binding, and both apps' e2e run the API's code.
      result.api = true;
      result.store = true;
      result.erp = true;
    } else return ALL;
  }
  return result;
}

const result = affected(changedFiles());
for (const [app, runs] of Object.entries(result)) console.log(`${app}=${runs}`);
