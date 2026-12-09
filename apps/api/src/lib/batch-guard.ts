import { counters } from '@qb/db';
import { sql } from 'drizzle-orm';
import type { Database } from './db';

/**
 * D1 has no interactive transactions, only batches that apply whole or not at all. A conditional
 * write (an UPDATE … WHERE rev = ?, a reservation that holds goods only if they are still free) is
 * followed by this guard: if the write changed nothing, the guard inserts a NULL into a NOT NULL
 * column, which aborts the whole batch. It stands in for the row lock a transaction would take.
 */
const GUARD = 'batch_guard';

/** Aborts the batch unless the statement just before it changed a row. */
export const abortUnlessChanged = (db: Database) =>
  db.insert(counters).select(sql`SELECT ${GUARD}, NULL WHERE changes() = 0`);

/** Whether a batch failed because a guard tripped (something changed since it was read). */
export const isGuardFailure = (error: unknown) => String(error).includes('counters.value');
