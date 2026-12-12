import type { PullResponse } from '@qb/contracts';
import { db, writeMeta } from '../../db/database';

/**
 * Writes a pull into the local copy, each row whole, and moves the cursor, in one transaction.
 * A snapshot replaces the shop's tables; today's best sellers, when they come, replace the last.
 * If something was recorded meanwhile (the outbox is not empty), nothing is written: the
 * server's rows would hide the change until it is sent, so the caller pushes and pulls again.
 * Returns whether it applied.
 */
export function applyPull(pull: PullResponse, snapshot: boolean): Promise<boolean> {
  const tables = [db.categories, db.products, db.users, db.orders, db.sales, db.cashDays];
  return db.transaction('rw', [...tables, db.meta, db.outbox], async () => {
    if ((await db.outbox.count()) > 0) return false;
    if (snapshot) await Promise.all(tables.map((table) => table.clear()));
    const { changes } = pull;
    await Promise.all([
      changes.categories && db.categories.bulkPut(changes.categories),
      changes.products && db.products.bulkPut(changes.products),
      changes.users && db.users.bulkPut(changes.users),
      changes.orders && db.orders.bulkPut(changes.orders),
      changes.sales && db.sales.bulkPut(changes.sales),
      changes.cashDays && db.cashDays.bulkPut(changes.cashDays),
      changes.settings && writeMeta('settings', changes.settings),
      pull.topSellers && writeMeta('topSellers', pull.topSellers),
    ]);
    await writeMeta('cursor', pull.cursor);
    return true;
  });
}
