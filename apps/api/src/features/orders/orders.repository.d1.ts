import { counters, customerOrders, orderLines, products, settings } from '@qb/db';
import { and, eq, inArray, lt, sql } from 'drizzle-orm';
import { ChangedEntity, logChange } from '../../lib/change-log';
import type { Database } from '../../lib/db';
import { uuidv7 } from '../../lib/uuid';
import type { OrdersRepository } from './orders.repository';
import { EXPIRABLE_STATUSES, ReservationOutcome } from './orders.types';

/**
 * D1 has no interactive transactions, only batches that apply whole or not at all. A reservation
 * is an UPDATE that holds goods only if they are still free, followed by this guard: if the update
 * changed nothing, it inserts a NULL into a NOT NULL column, which aborts the whole batch. It
 * stands in for the row lock a transaction would take.
 */
const RESERVATION_GUARD = 'reservation_guard';
const GUARD_FAILURE = 'counters.value';

export function createD1OrdersRepository(db: Database): OrdersRepository {
  return {
    async findById(id) {
      const [order] = await db.select().from(customerOrders).where(eq(customerOrders.id, id));
      return order;
    },

    async findByCode(code) {
      const [order] = await db.select().from(customerOrders).where(eq(customerOrders.code, code));
      return order;
    },

    linesOf: (orderId) =>
      db
        .select({
          productId: orderLines.productId,
          name: orderLines.nameSnapshot,
          unit: products.unit,
          qtyMilli: orderLines.qtyMilli,
          unitPriceCents: orderLines.unitPriceCents,
          amountCents: orderLines.amountCents,
        })
        .from(orderLines)
        .innerJoin(products, eq(products.id, orderLines.productId))
        .where(eq(orderLines.orderId, orderId)),

    async shopSettings() {
      const [row] = await db.select().from(settings).where(eq(settings.id, 1));
      if (!row) throw new Error('settings row missing: run the migrations');
      return row;
    },

    productsByIds: (ids) => db.select().from(products).where(inArray(products.id, ids)),

    async nextOrderNumber() {
      const [counter] = await db
        .update(counters)
        .set({ value: sql`${counters.value} + 1` })
        .where(eq(counters.name, 'order'))
        .returning({ value: counters.value });
      if (!counter) throw new Error('order counter missing: run the migrations');
      return counter.value;
    },

    async insertWithReservation(order, lines, now) {
      const writeLines = lines.map((line) =>
        db.insert(orderLines).values({
          id: uuidv7(now),
          orderId: order.id,
          productId: line.productId,
          nameSnapshot: line.name,
          qtyMilli: line.qtyMilli,
          unitPriceCents: line.unitPriceCents,
          amountCents: line.amountCents,
        }),
      );
      const holdGoods = lines.flatMap((line) => [
        db
          .update(products)
          .set({
            reservedMilli: sql`${products.reservedMilli} + ${line.qtyMilli}`,
            rev: sql`${products.rev} + 1`,
          })
          .where(
            and(
              eq(products.id, line.productId),
              sql`${products.stockOnHandMilli} - ${products.reservedMilli} >= ${line.qtyMilli}`,
            ),
          ),
        db.insert(counters).select(sql`SELECT ${RESERVATION_GUARD}, NULL WHERE changes() = 0`),
        logChange(db, ChangedEntity.Product, line.productId, now),
      ]);
      try {
        await db.batch([
          db.insert(customerOrders).values(order),
          ...writeLines,
          ...holdGoods,
          logChange(db, ChangedEntity.Order, order.id, now),
        ]);
        return ReservationOutcome.Saved;
      } catch (error) {
        if (String(error).includes(GUARD_FAILURE)) return ReservationOutcome.Taken;
        throw error;
      }
    },

    dueForExpiry: (now) =>
      db
        .select({ id: customerOrders.id })
        .from(customerOrders)
        .where(
          and(
            inArray(customerOrders.status, EXPIRABLE_STATUSES),
            lt(customerOrders.expiresAt, now),
          ),
        ),

    async expire(orderId, now) {
      const lines = await db
        .select({ productId: orderLines.productId, qtyMilli: orderLines.qtyMilli })
        .from(orderLines)
        .where(eq(orderLines.orderId, orderId));
      const releaseGoods = lines.flatMap((line) => [
        db
          .update(products)
          .set({
            reservedMilli: sql`max(0, ${products.reservedMilli} - ${line.qtyMilli})`,
            rev: sql`${products.rev} + 1`,
          })
          .where(eq(products.id, line.productId)),
        logChange(db, ChangedEntity.Product, line.productId, now),
      ]);
      await db.batch([
        db
          .update(customerOrders)
          .set({ status: 'expired', rev: sql`${customerOrders.rev} + 1` })
          .where(
            and(eq(customerOrders.id, orderId), inArray(customerOrders.status, EXPIRABLE_STATUSES)),
          ),
        ...releaseGoods,
        logChange(db, ChangedEntity.Order, orderId, now),
      ]);
    },
  };
}
