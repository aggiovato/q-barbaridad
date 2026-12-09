import type { BatchItem } from 'drizzle-orm/batch';
import type { Database } from './db';

/**
 * Many reads in one D1 batch. On the free plan a Worker may make 50 queries per request and a
 * batch counts as one, so a sync reads everything it needs in a couple of batches. Each group is
 * a list of selects (often one query split into chunks of ids); its rows come back flattened.
 */
type Read = BatchItem<'sqlite'>;
type RowOf<Q extends Read> = Q['_']['result'] extends readonly (infer Row)[] ? Row : never;

export async function readBatch<G extends Record<string, readonly Read[]>>(
  db: Database,
  groups: G,
): Promise<{ [K in keyof G]: RowOf<G[K][number]>[] }> {
  const keys = Object.keys(groups) as (keyof G)[];
  const reads: Read[] = keys.flatMap((key) => [...groups[key]]);
  const [first, ...rest] = reads;
  const results: readonly unknown[] = first ? await db.batch([first, ...rest]) : [];
  const out: Partial<Record<keyof G, unknown[]>> = {};
  let at = 0;
  for (const key of keys) {
    const count = groups[key]?.length ?? 0;
    out[key] = results.slice(at, at + count).flatMap((rows) => (Array.isArray(rows) ? rows : []));
    at += count;
  }
  // Each key holds the rows of its own selects, in order: the shape the signature states.
  return out as { [K in keyof G]: RowOf<G[K][number]>[] };
}

/** D1 binds at most 100 parameters per statement: ids go in chunks below that. */
export const MAX_IDS_PER_STATEMENT = 90;

export function chunked<T>(values: readonly T[], size = MAX_IDS_PER_STATEMENT): T[][] {
  const chunks: T[][] = [];
  for (let i = 0; i < values.length; i += size) chunks.push(values.slice(i, i + size));
  return chunks;
}
