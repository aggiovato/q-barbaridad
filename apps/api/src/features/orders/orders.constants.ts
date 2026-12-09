/** Wrong lookups allowed per IP in 15 minutes: enough for typos, too few to walk the codes. */
export const FAILED_LOOKUPS_PER_IP = 20;

/** Bytes of randomness in an order's lookup secret (32 characters in the link). */
export const LOOKUP_SECRET_BYTES = 24;

/** A looked-up order is personal: never cached anywhere. */
export const ORDER_VIEW_CACHE_CONTROL = 'no-store';
