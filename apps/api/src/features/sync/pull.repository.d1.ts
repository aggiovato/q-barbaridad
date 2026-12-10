import {
  cashSessions,
  categories,
  changeLog,
  customerOrders,
  devices,
  orderLines,
  products,
  saleLines,
  sales,
  saleVoids,
  settings,
  users,
} from '@qb/db';
import { holdsStock, ORDER_STATUSES } from '@qb/domain';
import { and, asc, desc, eq, gt, gte, inArray, isNull, lt, or, sql } from 'drizzle-orm';
import { chunked, readBatch } from '../../lib/batch-read';
import type { Database } from '../../lib/db';
import type { PullRepository } from './pull.repository';
import type { PulledRecords } from './pull.types';
import { tillSummaryFields } from './till-summary';

/** Orders that still hold goods: a device needs them whenever they were placed. */
const HOLDING_STATUSES = ORDER_STATUSES.filter(holdsStock);

const userFields = {
  id: users.id,
  displayName: users.displayName,
  role: users.role,
  disabledAt: users.disabledAt,
};

export function createD1PullRepository(db: Database): PullRepository {
  return {
    async changesSince(since, limit) {
      const entries = await db
        .select({ seq: changeLog.seq, entity: changeLog.entity, entityId: changeLog.entityId })
        .from(changeLog)
        .where(gt(changeLog.seq, since))
        .orderBy(asc(changeLog.seq))
        .limit(limit + 1);
      return { entries: entries.slice(0, limit), more: entries.length > limit };
    },

    async rowsOf(ids) {
      const rows = await readBatch(db, {
        categories: chunked(ids.categories).map((chunk) =>
          db.select().from(categories).where(inArray(categories.id, chunk)),
        ),
        products: chunked(ids.products).map((chunk) =>
          db.select().from(products).where(inArray(products.id, chunk)),
        ),
        users: chunked(ids.users).map((chunk) =>
          db.select(userFields).from(users).where(inArray(users.id, chunk)),
        ),
        orders: chunked(ids.orders).map((chunk) =>
          db.select().from(customerOrders).where(inArray(customerOrders.id, chunk)),
        ),
        orderLines: chunked(ids.orders).map((chunk) =>
          db.select().from(orderLines).where(inArray(orderLines.orderId, chunk)),
        ),
        sales: chunked(ids.sales).map((chunk) =>
          db.select().from(sales).where(inArray(sales.id, chunk)),
        ),
        saleLines: chunked(ids.sales).map((chunk) =>
          db.select().from(saleLines).where(inArray(saleLines.saleId, chunk)),
        ),
        saleVoids: chunked(ids.sales).map((chunk) =>
          db.select().from(saleVoids).where(inArray(saleVoids.saleId, chunk)),
        ),
        cashDays: chunked(ids.cashDays).map((chunk) =>
          db
            .select(tillSummaryFields)
            .from(cashSessions)
            .where(inArray(cashSessions.businessDay, chunk)),
        ),
        settings: ids.settings ? [db.select().from(settings).where(eq(settings.id, 1))] : [],
      });
      return { ...rows, settings: rows.settings[0] };
    },

    async snapshot({ since, fromDay }) {
      const recentSales = db.select({ id: sales.id }).from(sales).where(gte(sales.soldAt, since));
      const openOrders = or(
        gte(customerOrders.createdAt, since),
        inArray(customerOrders.status, HOLDING_STATUSES),
      );
      const shownOrders = db
        .select({ id: customerOrders.id })
        .from(customerOrders)
        .where(openOrders);
      // One batch runs as one transaction: the cursor and the rows are of the same moment.
      const rows = await readBatch(db, {
        cursor: [
          db.select({ seq: sql<number>`coalesce(max(${changeLog.seq}), 0)` }).from(changeLog),
        ],
        categories: [db.select().from(categories)],
        products: [db.select().from(products)],
        users: [db.select(userFields).from(users)],
        orders: [db.select().from(customerOrders).where(openOrders)],
        orderLines: [db.select().from(orderLines).where(inArray(orderLines.orderId, shownOrders))],
        sales: [db.select().from(sales).where(gte(sales.soldAt, since))],
        saleLines: [db.select().from(saleLines).where(inArray(saleLines.saleId, recentSales))],
        saleVoids: [db.select().from(saleVoids).where(inArray(saleVoids.saleId, recentSales))],
        cashDays: [
          db
            .select(tillSummaryFields)
            .from(cashSessions)
            .where(gte(cashSessions.businessDay, fromDay)),
        ],
        settings: [db.select().from(settings).where(eq(settings.id, 1))],
      });
      const { cursor, ...records } = rows;
      const result: PulledRecords = { ...records, settings: records.settings[0] };
      return { cursor: cursor[0]?.seq ?? 0, records: result };
    },

    async topSellers({ fromDay, beforeDay }, limit) {
      const rows = await db
        .select({ productId: saleLines.productId })
        .from(saleLines)
        .innerJoin(sales, eq(sales.id, saleLines.saleId))
        .innerJoin(products, eq(products.id, saleLines.productId))
        .leftJoin(saleVoids, eq(saleVoids.saleId, sales.id))
        .where(
          and(
            gte(sales.businessDay, fromDay),
            lt(sales.businessDay, beforeDay),
            eq(products.lifecycle, 'active'),
            isNull(saleVoids.id),
          ),
        )
        .groupBy(saleLines.productId)
        .orderBy(desc(sql`count(distinct ${sales.id})`), asc(products.name))
        .limit(limit);
      return rows.map((row) => row.productId);
    },

    async markSynced(deviceId, now) {
      await db.update(devices).set({ lastSyncAt: now }).where(eq(devices.id, deviceId));
    },
  };
}
