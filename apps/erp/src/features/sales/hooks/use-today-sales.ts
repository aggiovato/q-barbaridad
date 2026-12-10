import { useLiveQuery } from 'dexie-react-hooks';
import { businessDay, cents, type Cents } from '@qb/domain';
import { db, readMeta } from '../../../db/database';
import type { SaleRow } from '../../../db/db.types';

export interface TodaySale extends SaleRow {
  /** Still in the outbox: recorded here, not yet on the server. */
  unsent: boolean;
}

export interface TodaySales {
  sales: TodaySale[];
  /** Sales not voided, and what they took. */
  count: number;
  total: Cents;
}

/** Today's sales in the shop's time zone, newest first. Undefined while reading. */
export function useTodaySales(): TodaySales | undefined {
  return useLiveQuery(async () => {
    const settings = await readMeta('settings');
    const day = businessDay(Date.now(), settings?.timeZone);
    const [rows, outbox] = await Promise.all([
      db.sales.where('day').equals(day).toArray(),
      db.outbox.toArray(),
    ]);
    const unsent = new Set(
      outbox.flatMap(({ command }) =>
        command.type === 'sale.register' ? [command.payload.saleId] : [],
      ),
    );
    const sales = rows
      .toSorted((a, b) => b.soldAt - a.soldAt)
      .map((sale) => ({ ...sale, unsent: unsent.has(sale.id) }));
    const kept = sales.filter((sale) => !sale.voided);
    return {
      sales,
      count: kept.length,
      total: cents(kept.reduce((sum, sale) => sum + sale.total, 0)),
    };
  });
}
