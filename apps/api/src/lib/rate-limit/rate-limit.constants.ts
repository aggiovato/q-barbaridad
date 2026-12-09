/** Failures count for 15 minutes; a key with too many in that window is refused. */
export const RATE_LIMIT_WINDOW_MS = 15 * 60_000;
/** Failures older than a day are pruned by the cron. */
export const RATE_LIMIT_RETENTION_MS = 24 * 60 * 60_000;
