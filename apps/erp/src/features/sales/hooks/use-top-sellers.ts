import { useLiveQuery } from 'dexie-react-hooks';
import { db, readMeta } from '../../../db/database';
import { TOP_SELLERS } from '../sales.constants';
import { stockNote } from '../../../lib/stock';

/**
 * The quick-sale grid: the best sellers the server ranked for today (the same on every device,
 * and fixed all day so a tile never moves under the finger), topped up by name while there are
 * not enough, or none yet. Paused products stay off it (domain rule), also when paused since the
 * ranking. What the records say is sold out goes last: still there, but not under the thumb.
 * Undefined while reading; `catalogue` says how many products the device has at all.
 */
export function useTopSellers() {
  return useLiveQuery(async () => {
    const [products, ranking, catalogue] = await Promise.all([
      db.products.where('lifecycle').equals('active').toArray(),
      readMeta('topSellers'),
      db.products.count(),
    ]);
    const place = new Map(ranking?.productIds.map((id, index) => [id, index]));
    const out = (product: (typeof products)[number]) => (stockNote(product) === 'out' ? 1 : 0);
    const ranked = products.toSorted(
      (a, b) =>
        out(a) - out(b) ||
        (place.get(a.id) ?? Infinity) - (place.get(b.id) ?? Infinity) ||
        a.name.localeCompare(b.name, 'es'),
    );
    return { products: ranked.slice(0, TOP_SELLERS), catalogue };
  });
}
