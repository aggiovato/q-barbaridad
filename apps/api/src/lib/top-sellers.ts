import { products, saleLines, saleVoids, sales } from '@qb/db';
import { businessDay } from '@qb/domain';
import { and, asc, desc, eq, gte, isNull, lt, sql } from 'drizzle-orm';
import type { Database } from './db';

/**
 * «Más vendidos», shared by the ERP's quick-sale grid (through the pull) and the store's
 * «popular» products: how many are ranked, and over how many business days before today.
 */
export const TOP_SELLERS = 12;
export const TOP_SELLERS_DAYS = 35;

const DAY_MS = 24 * 60 * 60 * 1000;

/** The business days a ranking counts: from `fromDay` up to, not including, `beforeDay`. */
export interface RankingWindow {
  fromDay: number;
  beforeDay: number;
}

/** The window ranked on a day: the days before it, today left out so the list holds all day. */
export const rankingWindow = (now: number): RankingWindow => ({
  fromDay: businessDay(now - TOP_SELLERS_DAYS * DAY_MS),
  beforeDay: businessDay(now),
});

/**
 * Active products by how many sales (not voided) in the window included them, then by name. One
 * query; the store's catalogue and each device's daily pull both read it.
 */
export async function topSellerIds(db: Database, window: RankingWindow, limit = TOP_SELLERS) {
  const rows = await db
    .select({ productId: saleLines.productId })
    .from(saleLines)
    .innerJoin(sales, eq(sales.id, saleLines.saleId))
    .innerJoin(products, eq(products.id, saleLines.productId))
    .leftJoin(saleVoids, eq(saleVoids.saleId, sales.id))
    .where(
      and(
        gte(sales.businessDay, window.fromDay),
        lt(sales.businessDay, window.beforeDay),
        eq(products.lifecycle, 'active'),
        isNull(saleVoids.id),
      ),
    )
    .groupBy(saleLines.productId)
    .orderBy(desc(sql`count(distinct ${sales.id})`), asc(products.name))
    .limit(limit);
  return rows.map((row) => row.productId);
}
