import { CommandResult } from '@qb/contracts';
import {
  cashCounts,
  cashMovements,
  cashSessions,
  categories,
  counters,
  customerOrders,
  devices,
  orderLines,
  priceChanges,
  products,
  purchaseLines,
  purchases,
  saleLines,
  sales,
  saleVoids,
  stockCounts,
  stockMovements,
  syncCommands,
  settings,
} from '@qb/db';
import { cents, qty, type BusinessDay } from '@qb/domain';
import { and, asc, eq, gte, inArray, like, or, sql } from 'drizzle-orm';
import type { BatchItem } from 'drizzle-orm/batch';
import { abortUnlessChanged, isGuardFailure } from '../../lib/batch-guard';
import { chunked, readBatch } from '../../lib/batch-read';
import { logChange } from '../../lib/change-log';
import type { Database } from '../../lib/db';
import type { PushRepository } from './push.repository';
import { tillSummaryFields } from './till-summary';
import {
  CommitOutcome,
  type FieldTimes,
  type OrderState,
  type ProductState,
  type SaleState,
  type TillDay,
} from './push.types';

/** The till's version row in `counters`. */
const TILL = 'till';

/**
 * A product's stock rebuilt from its facts, as `stockOnHand` in @qb/domain states it: the latest
 * count plus every movement after it (all of them before the first count). Run in the same batch
 * as the facts, it holds whatever order they arrive in. The push spec checks it against the domain.
 */
const PRODUCT = sql.raw('"products"."id"');
const LATEST_COUNT = (column: 'counted_milli' | 'at') =>
  sql.raw(
    `(SELECT c.${column} FROM stock_counts c WHERE c.product_id = "products"."id" ORDER BY c.at DESC, c.id ASC LIMIT 1)`,
  );
const STOCK_FROM_FACTS = sql`coalesce(${LATEST_COUNT('counted_milli')}, 0) + (
  SELECT coalesce(sum(m.delta_milli), 0) FROM stock_movements m
  WHERE m.product_id = ${PRODUCT} AND m.at > coalesce(${LATEST_COUNT('at')}, -1))`;

const isConstraintFailure = (error: unknown) =>
  /UNIQUE constraint failed|PRIMARY KEY/.test(String(error));

const fieldTimesOf = (json: string): FieldTimes => {
  const parsed: unknown = JSON.parse(json);
  return parsed && typeof parsed === 'object' ? (parsed as FieldTimes) : {};
};

export function createD1PushRepository(db: Database): PushRepository {
  return {
    async loadContext(needs) {
      const factIds = chunked(needs.factIds);
      const rows = await readBatch(db, {
        settings: [
          db
            .select({
              timeZone: settings.timeZone,
              initialCash: settings.initialCashCents,
            })
            .from(settings)
            .where(eq(settings.id, 1)),
        ],
        till: [db.select({ value: counters.value }).from(counters).where(eq(counters.name, TILL))],
        stored: chunked(needs.commandIds).map((ids) =>
          db
            .select({ id: syncCommands.id, result: syncCommands.result })
            .from(syncCommands)
            .where(inArray(syncCommands.id, ids)),
        ),
        sales: chunked(needs.saleIds).map((ids) =>
          db
            .select({
              id: sales.id,
              total: sales.totalCents,
              voided: sql<number>`EXISTS (SELECT 1 FROM sale_voids v WHERE v.sale_id = ${sales.id})`,
            })
            .from(sales)
            .where(inArray(sales.id, ids)),
        ),
        saleLines: chunked(needs.saleIds).map((ids) =>
          db.select().from(saleLines).where(inArray(saleLines.saleId, ids)),
        ),
        orders: chunked(needs.orderIds).map((ids) =>
          db
            .select({
              id: customerOrders.id,
              code: customerOrders.code,
              status: customerOrders.status,
              fulfilment: customerOrders.fulfilment,
              total: customerOrders.totalCents,
              rev: customerOrders.rev,
            })
            .from(customerOrders)
            .where(inArray(customerOrders.id, ids)),
        ),
        orderLines: chunked(needs.orderIds).map((ids) =>
          db.select().from(orderLines).where(inArray(orderLines.orderId, ids)),
        ),
        categories: chunked(needs.categoryIds).map((ids) =>
          db.select({ id: categories.id }).from(categories).where(inArray(categories.id, ids)),
        ),
        taken: [
          ...factIds.map((ids) =>
            db.select({ id: purchases.id }).from(purchases).where(inArray(purchases.id, ids)),
          ),
          ...factIds.map((ids) =>
            db.select({ id: stockCounts.id }).from(stockCounts).where(inArray(stockCounts.id, ids)),
          ),
          ...factIds.map((ids) =>
            db
              .select({ id: cashMovements.id })
              .from(cashMovements)
              .where(inArray(cashMovements.id, ids)),
          ),
          ...factIds.map((ids) =>
            db.select({ id: cashCounts.id }).from(cashCounts).where(inArray(cashCounts.id, ids)),
          ),
        ],
        skus: chunked(needs.skus).map((skus) =>
          db
            .select({ id: products.id, sku: products.sku })
            .from(products)
            .where(inArray(products.sku, skus)),
        ),
        slugs: needs.slugBases.map((base) =>
          db
            .select({ slug: products.slug })
            .from(products)
            .where(or(eq(products.slug, base), like(products.slug, `${base}-%`))),
        ),
      });

      const shop = rows.settings[0];
      const till = rows.till[0];
      if (!shop || !till) throw new Error('settings or till counter missing: run the migrations');

      const linesBySale = Map.groupBy(rows.saleLines, (line) => line.saleId);
      const saleStates = rows.sales.map((sale): SaleState => ({
        id: sale.id,
        total: cents(sale.total),
        voided: Boolean(sale.voided),
        lines: (linesBySale.get(sale.id) ?? []).map((line) => ({
          productId: line.productId,
          name: line.nameSnapshot,
          unit: line.unit,
          qty: qty(line.qtyMilli),
          unitPrice: cents(line.unitPriceCents),
          unitCost: cents(line.unitCostCents),
          amount: cents(line.amountCents),
          cost: cents(line.costCents),
        })),
      }));
      const linesByOrder = Map.groupBy(rows.orderLines, (line) => line.orderId);
      const orderStates = rows.orders.map((order): OrderState => ({
        ...order,
        total: cents(order.total),
        lines: (linesByOrder.get(order.id) ?? []).map((line) => ({
          productId: line.productId,
          name: line.nameSnapshot,
          qty: qty(line.qtyMilli),
          unitPrice: cents(line.unitPriceCents),
        })),
      }));

      return {
        rules: {
          timeZone: shop.timeZone,
          initialCash: cents(shop.initialCash),
        },
        stored: new Map(
          rows.stored.map((row) => [row.id, CommandResult.parse(JSON.parse(row.result))]),
        ),
        tillVersion: till.value,
        sales: new Map(saleStates.map((sale) => [sale.id, sale])),
        orders: new Map(orderStates.map((order) => [order.id, order])),
        categories: new Set(rows.categories.map((row) => row.id)),
        takenIds: new Set(rows.taken.map((row) => row.id)),
        skuOwners: new Map(
          rows.skus.flatMap((row) => (row.sku === null ? [] : [[row.sku, row.id] as const])),
        ),
        slugs: new Set(rows.slugs.map((row) => row.slug)),
      };
    },

    async loadState(needs) {
      const touched = new Set<number>(needs.tillDays);
      const from = needs.tillDays.length > 0 ? Math.min(...needs.tillDays) : undefined;
      const days = chunked(needs.tillDays);
      const rows = await readBatch(db, {
        products: chunked(needs.productIds).map((ids) =>
          db.select().from(products).where(inArray(products.id, ids)),
        ),
        sessions:
          from === undefined
            ? []
            : [
                db
                  .select(tillSummaryFields)
                  .from(cashSessions)
                  .where(
                    gte(
                      cashSessions.businessDay,
                      sql`coalesce((SELECT max(business_day) FROM cash_sessions WHERE business_day < ${from}), ${from})`,
                    ),
                  )
                  .orderBy(asc(cashSessions.businessDay)),
              ],
        movements: days.map((ids) =>
          db
            .select({
              day: cashMovements.businessDay,
              amount: cashMovements.amountCents,
              at: cashMovements.at,
            })
            .from(cashMovements)
            .where(inArray(cashMovements.businessDay, ids)),
        ),
        counts: days.map((ids) =>
          db
            .select({
              day: cashCounts.businessDay,
              counted: cashCounts.countedCents,
              at: cashCounts.at,
            })
            .from(cashCounts)
            .where(inArray(cashCounts.businessDay, ids))
            .orderBy(asc(cashCounts.at), asc(cashCounts.id)),
        ),
      });

      const movementsByDay = Map.groupBy(rows.movements, (row) => row.day);
      const countsByDay = Map.groupBy(rows.counts, (row) => row.day);
      const till = rows.sessions.map((session): TillDay => ({
        day: session.day as BusinessDay,
        anchor: from !== undefined && session.day < from,
        storedOpening: cents(session.opening),
        opening: cents(session.opening),
        openedAt: session.openedAt,
        ...(touched.has(session.day)
          ? {
              facts: {
                movements: (movementsByDay.get(session.day) ?? []).map((row) => ({
                  amount: cents(row.amount),
                  at: row.at,
                })),
                counts: (countsByDay.get(session.day) ?? []).map((row) => ({
                  counted: cents(row.counted),
                  at: row.at,
                })),
              },
            }
          : {
              summary: {
                lastCount: session.lastCount === null ? null : cents(session.lastCount),
                movedAfterCount: cents(session.movedAfterCount),
                movedTotal: cents(session.movedTotal),
              },
            }),
      }));

      return {
        products: new Map(
          rows.products.map((row): [string, ProductState] => [
            row.id,
            {
              id: row.id,
              name: row.name,
              slug: row.slug,
              sku: row.sku,
              categoryId: row.categoryId,
              unit: row.unit,
              description: row.description,
              artKey: row.artKey,
              lifecycle: row.lifecycle,
              online: row.online,
              averageCost: cents(row.averageCostCents),
              lastCost: cents(row.lastCostCents),
              price: cents(row.priceCents),
              offerPrice: row.offerPriceCents === null ? null : cents(row.offerPriceCents),
              offer: { active: row.offerActive, percent: row.offerPercent },
              onHand: qty(row.stockOnHandMilli),
              reserved: qty(row.reservedMilli),
              fieldTimes: fieldTimesOf(row.fieldTimes),
              rev: row.rev,
            },
          ]),
        ),
        till,
      };
    },

    async commit(writes) {
      const { now } = writes;
      const statements: BatchItem<'sqlite'>[] = [
        ...writes.commands.map((row) => db.insert(syncCommands).values(row)),
        ...(writes.till
          ? [
              db
                .update(counters)
                .set({ value: sql`${counters.value} + 1` })
                .where(and(eq(counters.name, TILL), eq(counters.value, writes.till.version))),
              abortUnlessChanged(db),
              ...writes.till.sessions.map((row) => db.insert(cashSessions).values(row)),
              ...writes.till.openings.map(({ day, opening }) =>
                db
                  .update(cashSessions)
                  .set({ openingBalanceCents: opening })
                  .where(eq(cashSessions.businessDay, day)),
              ),
            ]
          : []),
        ...writes.products.flatMap((product): BatchItem<'sqlite'>[] => {
          const fields = {
            name: product.name,
            sku: product.sku,
            categoryId: product.categoryId,
            description: product.description,
            artKey: product.artKey,
            lifecycle: product.lifecycle,
            online: product.online,
            averageCostCents: product.averageCost,
            lastCostCents: product.lastCost,
            priceCents: product.price,
            offerPriceCents: product.offerPrice,
            offerPercent: product.offer.percent,
            offerActive: product.offer.active,
            reservedMilli: product.reserved,
            fieldTimes: JSON.stringify(product.fieldTimes),
            updatedAt: now,
          };
          if (product.rev === undefined) {
            return [
              db.insert(products).values({
                ...fields,
                id: product.id,
                slug: product.slug,
                unit: product.unit,
                createdAt: now,
              }),
            ];
          }
          return [
            db
              .update(products)
              .set({ ...fields, rev: sql`${products.rev} + 1` })
              .where(and(eq(products.id, product.id), eq(products.rev, product.rev))),
            abortUnlessChanged(db),
          ];
        }),
        ...writes.priceChanges.map((row) => db.insert(priceChanges).values(row)),
        ...writes.sales.map((row) => db.insert(sales).values(row)),
        ...writes.saleLines.map((row) => db.insert(saleLines).values(row)),
        ...writes.saleVoids.map((row) => db.insert(saleVoids).values(row)),
        ...writes.purchases.map((row) => db.insert(purchases).values(row)),
        ...writes.purchaseLines.map((row) => db.insert(purchaseLines).values(row)),
        ...writes.stockMovements.map((row) => db.insert(stockMovements).values(row)),
        ...writes.stockCounts.map((row) => db.insert(stockCounts).values(row)),
        ...(writes.till?.movements ?? []).map((row) => db.insert(cashMovements).values(row)),
        ...(writes.till?.counts ?? []).map((row) => db.insert(cashCounts).values(row)),
        ...writes.orders.flatMap((order) => [
          db
            .update(customerOrders)
            .set({
              status: order.status,
              saleId: order.saleId,
              rev: sql`${customerOrders.rev} + 1`,
            })
            .where(and(eq(customerOrders.id, order.id), eq(customerOrders.rev, order.rev))),
          abortUnlessChanged(db),
        ]),
        ...writes.restock.map((id) =>
          db
            .update(products)
            .set({ stockOnHandMilli: STOCK_FROM_FACTS })
            .where(eq(products.id, id)),
        ),
        ...writes.changes.map((change) => logChange(db, change.entity, change.id, now)),
        db.update(devices).set({ lastSyncAt: now }).where(eq(devices.id, writes.deviceId)),
      ];
      const [first, ...rest] = statements;
      if (!first) return CommitOutcome.Saved;
      try {
        await db.batch([first, ...rest]);
        return CommitOutcome.Saved;
      } catch (error) {
        if (isGuardFailure(error) || isConstraintFailure(error)) return CommitOutcome.Conflict;
        throw error;
      }
    },
  };
}
