/**
 * The catalog feature's server-only API: what loaders read from the shop's API. Kept apart from
 * `index.ts` so the contracts' runtime checks (zod) never ship to the browser.
 */
export { loadCatalog, loadProductPage } from './data/catalog.server';
