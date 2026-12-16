import { useLiveQuery } from 'dexie-react-hooks';
import { businessDay, cents, margin, type BasisPoints, type Cents } from '@qb/domain';
import { db, readMeta, unsentCount } from '../../../db/database';
import type { OrderRow, ProductRow } from '../../../db/db.types';
import { stockNote } from '../../../lib/stock';

/** Orders the shop still has to prepare or hand over. */
const OPEN: readonly OrderRow['status'][] = ['placed', 'ready'];

/** One product's share of the day: how many sales took it. */
export interface DayBestSeller {
  productId: string;
  name: string;
  sales: number;
  /** Its art: its own illustration, else its category's (`productArt`). */
  artKey: string | null;
  categorySlug: string | undefined;
}

/** The day as «Inicio» reads it, from this device's copy (offline included). */
export interface Day {
  /** When the day was read (ms): its date heads the column. */
  now: number;
  /** Sales not voided, and what they took. */
  count: number;
  total: Cents;
  /** Margin over what was sold; only on an owner's device (costs reach no one else). */
  margin: BasisPoints | undefined;
  /** Sales started in each hour of the day, 0 to 23. */
  byHour: number[];
  bestSellers: DayBestSeller[];
  /** Open orders, the one expiring first on top. */
  orders: OrderRow[];
  /** Active products out of stock or running out, out first. */
  running: ProductRow[];
  /** Changes recorded here and not sent yet; what the server refused. */
  unsent: number;
  refused: number;
}

/** Undefined while reading. */
export function useDay(): Day | undefined {
  return useLiveQuery(async () => {
    const settings = await readMeta('settings');
    const timeZone = settings?.timeZone;
    const now = Date.now();
    const day = businessDay(now, timeZone);
    const [sales, orders, products, categories, unsent, refused] = await Promise.all([
      db.sales.where('day').equals(day).toArray(),
      db.orders
        .where('status')
        .anyOf([...OPEN])
        .toArray(),
      db.products.where('lifecycle').equals('active').toArray(),
      db.categories.toArray(),
      unsentCount(),
      db.rejected.count(),
    ]);
    const kept = sales.filter((sale) => !sale.voided);
    const total = cents(kept.reduce((sum, sale) => sum + sale.total, 0));
    const costs = kept.map((sale) => sale.cost);
    const cost = costs.every((each) => each !== undefined)
      ? cents(costs.reduce((sum: number, each) => sum + (each ?? 0), 0))
      : undefined;

    const hourOf = new Intl.DateTimeFormat('en-GB', {
      hour: 'numeric',
      hourCycle: 'h23',
      timeZone,
    });
    const byHour = Array.from({ length: 24 }, () => 0);
    const best = new Map<string, DayBestSeller>();
    for (const sale of kept) {
      const hour = Number(hourOf.format(sale.soldAt));
      byHour[hour] = (byHour[hour] ?? 0) + 1;
      for (const line of new Map(sale.lines.map((each) => [each.productId, each])).values()) {
        const entry = best.get(line.productId) ?? {
          productId: line.productId,
          name: line.name,
          sales: 0,
          artKey: null,
          categorySlug: undefined,
        };
        entry.sales += 1;
        best.set(line.productId, entry);
      }
    }

    const byId = new Map(products.map((product) => [product.id, product]));
    const rank = (product: ProductRow) => (stockNote(product) === 'out' ? 0 : 1);
    return {
      now,
      count: kept.length,
      total,
      margin: cost === undefined || kept.length === 0 ? undefined : margin(cost, total).onPrice,
      byHour,
      bestSellers: [...best.values()]
        .toSorted((a, b) => b.sales - a.sales || a.name.localeCompare(b.name, 'es'))
        .slice(0, 4)
        .map((entry) => {
          const product = byId.get(entry.productId);
          const category = categories.find(({ id }) => id === product?.categoryId);
          return { ...entry, artKey: product?.artKey ?? null, categorySlug: category?.slug };
        }),
      orders: orders.toSorted((a, b) => a.expiresAt - b.expiresAt),
      running: products
        .filter((product) => stockNote(product) !== undefined)
        .toSorted((a, b) => rank(a) - rank(b) || a.name.localeCompare(b.name, 'es')),
      unsent,
      refused,
    };
  });
}

/** How many store orders wait for the shop: the count on «Pedidos». */
export function useOpenOrders(): number {
  return useLiveQuery(
    () =>
      db.orders
        .where('status')
        .anyOf([...OPEN])
        .count(),
    [],
    0,
  );
}
