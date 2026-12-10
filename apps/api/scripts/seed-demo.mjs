#!/usr/bin/env node
/**
 * Prints the SQL that loads the demo catalogue (categories, products, opening stock) into a
 * database, production included: no users and no settings, so nothing here signs anyone in or
 * prices anything for the shop. Its rows carry the demo id prefix (`demo-catalog.mjs`), to be
 * removed before the shop uses the system for real.
 *
 *   pnpm --filter api db:seed:demo        # writes .wrangler/seed-demo.sql
 *   pnpm --filter api exec wrangler d1 execute DB --remote --file .wrangler/seed-demo.sql
 *
 * Safe to repeat: names, prices and offers are refreshed, stock is never set twice.
 */
import { catalogStatements } from './demo-catalog.mjs';

console.log(catalogStatements(Date.now()).join('\n'));
