import { useLiveQuery } from 'dexie-react-hooks';
import { businessDay } from '@qb/domain';
import { db, readMeta } from '../../../db/database';
import type { ProductRow } from '../../../db/db.types';
import { TOP_SELLERS, TOP_SELLERS_DAYS } from '../sales.constants';

const DAY = 86_400_000;

/**
 * The quick-sale grid: the active products sold most often lately on this device's copy, topped
 * up by name when there are not enough sales yet. Paused products stay off it (domain rule).
 * Only days before today count, so the tiles keep their places all day: at the counter a tile
 * must not move under the finger after a sale. Undefined while reading; `catalogue` says how
 * many products the device has at all.
 */
export function useTopSellers() {
  return useLiveQuery(async () => {
    const since = Date.now() - TOP_SELLERS_DAYS * DAY;
    const [products, sales] = await Promise.all([
      db.products.where('lifecycle').equals('active').toArray(),
      db.sales.where('soldAt').above(since).toArray(),
    ]);
    const today = businessDay(Date.now(), (await readMeta('settings'))?.timeZone);
    const times = new Map<string, number>();
    for (const sale of sales) {
      if (sale.voided || sale.day >= today) continue;
      for (const line of sale.lines)
        times.set(line.productId, (times.get(line.productId) ?? 0) + 1);
    }
    const ranked: ProductRow[] = products.toSorted(
      (a, b) =>
        (times.get(b.id) ?? 0) - (times.get(a.id) ?? 0) || a.name.localeCompare(b.name, 'es'),
    );
    return { products: ranked.slice(0, TOP_SELLERS), catalogue: await db.products.count() };
  });
}
