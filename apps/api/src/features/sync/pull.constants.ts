/**
 * A first sync brings the whole catalogue and, of what grows every day (sales, orders, the till),
 * the last five weeks: enough for the day's work and the month's figures, and small enough for a
 * slow connection. Older history stays on the server.
 */
export const SNAPSHOT_DAYS = 35;

/** What a pull answers must never be cached: it is one device's view, behind its session. */
export const PULL_CACHE_CONTROL = 'private, no-store';

/**
 * «Más vendidos»: how many products the counter's grid ranks, and over how many days before
 * today. Ranked once a day per device (see `PullRequest.ranked`), so its read stays cheap.
 */
export const TOP_SELLERS = 12;
export const TOP_SELLERS_DAYS = 35;
