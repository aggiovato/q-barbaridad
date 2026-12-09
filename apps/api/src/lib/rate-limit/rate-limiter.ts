/** Failures allowed per key within the window, e.g. `{ 'user:ana': 5, 'ip:1.2.3.4': 30 }`. */
export type RateLimits = Record<string, number>;

/**
 * Back-off for guessing (passwords, order lookups): failures are recorded per key (a username, an
 * IP) and a key with too many in the window is refused before anything is checked.
 */
export interface RateLimiter {
  assertAllowed(limits: RateLimits, now: number): Promise<void>;
  recordFailure(keys: string[], now: number): Promise<void>;
  clear(key: string): Promise<void>;
  prune(now: number): Promise<void>;
}
