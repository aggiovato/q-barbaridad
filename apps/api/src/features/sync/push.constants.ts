/**
 * Reads, folds and one batch per attempt. Another writer changing what a push read (a sale on
 * another device, the cron expiring an order) makes it read again; after this many tries the push
 * answers `sync_busy` and the device retries later, with nothing applied.
 */
export const MAX_ATTEMPTS = 3;
