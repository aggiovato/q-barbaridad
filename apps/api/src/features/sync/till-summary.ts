import { cashSessions } from '@qb/db';
import { sql } from 'drizzle-orm';

/**
 * A till session's figures in SQL, by `tillBalance`'s rule in @qb/domain: the latest count plus
 * what moved after it, or the opening plus everything that moved. Push folds the till with them;
 * pull reports them. The push spec checks them against the domain.
 */
const SESSION = sql.raw('"cash_sessions"."business_day"');
const latestCount = (column: 'counted_cents' | 'at') =>
  sql.raw(
    `(SELECT c.${column} FROM cash_counts c WHERE c.business_day = "cash_sessions"."business_day" ORDER BY c.at DESC, c.id ASC LIMIT 1)`,
  );

export const tillSummaryFields = {
  day: cashSessions.businessDay,
  opening: cashSessions.openingBalanceCents,
  openedAt: cashSessions.openedAt,
  closedAt: cashSessions.closedAt,
  lastCount: sql<number | null>`${latestCount('counted_cents')}`,
  movedTotal: sql<number>`(SELECT coalesce(sum(m.amount_cents), 0)
    FROM cash_movements m WHERE m.business_day = ${SESSION})`,
  movedAfterCount: sql<number>`(SELECT coalesce(sum(m.amount_cents), 0)
    FROM cash_movements m WHERE m.business_day = ${SESSION}
    AND m.at > coalesce(${latestCount('at')}, -1))`,
};

/** What a session holds now, from its summary. */
export const closingFromSummary = (row: {
  opening: number;
  lastCount: number | null;
  movedTotal: number;
  movedAfterCount: number;
}) => (row.lastCount === null ? row.opening + row.movedTotal : row.lastCount + row.movedAfterCount);
