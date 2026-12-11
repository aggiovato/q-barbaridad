/** The catalogue may be a minute old, in browsers and at the edge: prices change seldom. */
export const CATALOG_CACHE_CONTROL = 'public, max-age=60';

/**
 * At or below this much available (thousandths of the unit: 6 units, 6 lb) the store is told how
 * much is left, to say «Quedan 3» and cap the basket; above it, only that it can be ordered.
 */
export const LOW_STOCK_MILLI = 6_000;
