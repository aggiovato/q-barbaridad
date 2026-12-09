import { authAttempts } from '@qb/db';
import { and, count, eq, gt, inArray, lt } from 'drizzle-orm';
import type { Database } from '../db';
import { AppError } from '../errors';
import { RATE_LIMIT_RETENTION_MS, RATE_LIMIT_WINDOW_MS } from './rate-limit.constants';
import type { RateLimiter } from './rate-limiter';

/** The rate limiter on D1: Workers' free plan has no rate-limiting binding. */
export function createD1RateLimiter(db: Database): RateLimiter {
  return {
    async assertAllowed(limits, now) {
      const rows = await db
        .select({ key: authAttempts.key, failures: count() })
        .from(authAttempts)
        .where(
          and(
            inArray(authAttempts.key, Object.keys(limits)),
            gt(authAttempts.at, now - RATE_LIMIT_WINDOW_MS),
          ),
        )
        .groupBy(authAttempts.key);
      if (rows.some(({ key, failures }) => failures >= (limits[key] ?? Infinity))) {
        throw new AppError('too_many_attempts', { retryAfterSeconds: RATE_LIMIT_WINDOW_MS / 1000 });
      }
    },

    async recordFailure(keys, now) {
      await db.insert(authAttempts).values(keys.map((key) => ({ key, at: now })));
    },

    async clear(key) {
      await db.delete(authAttempts).where(eq(authAttempts.key, key));
    },

    async prune(now) {
      await db.delete(authAttempts).where(lt(authAttempts.at, now - RATE_LIMIT_RETENTION_MS));
    },
  };
}
