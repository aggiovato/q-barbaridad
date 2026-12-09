import type { OrderView, PlacedOrder } from '@qb/contracts';
import { cents, qty } from '@qb/domain';
import type { NewOrder, OrderLineRecord, OrderRecord } from './orders.types';

/** What the customer gets back after placing an order (or sending it again). */
export const toPlacedOrder = (order: OrderRecord | Required<NewOrder>): PlacedOrder => ({
  code: order.code,
  lookupSecret: order.lookupSecret,
  status: order.status,
  goods: cents(order.goodsCents),
  holdFee: cents(order.holdFeeCents),
  deliveryFee: cents(order.deliveryFeeCents),
  total: cents(order.totalCents),
  expiresAt: order.expiresAt,
});

/** An order as its customer sees it when they look it up. */
export const toOrderView = (order: OrderRecord, lines: OrderLineRecord[]): OrderView => ({
  code: order.code,
  status: order.status,
  hold: order.hold,
  fulfilment: order.fulfilment,
  lines: lines.map((line) => ({
    name: line.name,
    unit: line.unit,
    qty: qty(line.qtyMilli),
    unitPrice: cents(line.unitPriceCents),
    amount: cents(line.amountCents),
  })),
  goods: cents(order.goodsCents),
  holdFee: cents(order.holdFeeCents),
  deliveryFee: cents(order.deliveryFeeCents),
  total: cents(order.totalCents),
  createdAt: order.createdAt,
  expiresAt: order.expiresAt,
});
