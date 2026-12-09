import type { OrderShort } from '@qb/contracts';
import type { customerOrders, products, settings } from '@qb/db';
import type { Cents, SaleUnit } from '@qb/domain';

export type OrderRecord = typeof customerOrders.$inferSelect;
export type NewOrder = typeof customerOrders.$inferInsert;
export type ProductRecord = typeof products.$inferSelect;
export type ShopSettings = typeof settings.$inferSelect;

/** A line of an order about to be written: its price fixed at the moment it was placed. */
export interface NewOrderLine {
  productId: string;
  name: string;
  qtyMilli: number;
  unitPriceCents: Cents;
  amountCents: Cents;
}

/** A line of a stored order with its product's unit, as the customer sees it. */
export interface OrderLineRecord {
  productId: string;
  name: string;
  unit: SaleUnit;
  qtyMilli: number;
  unitPriceCents: number;
  amountCents: number;
}

/** A line the shop cannot hold, with what is left of it. */
export type ShortLine = OrderShort['short'][number];

/** How writing an order with its reservation ended. */
export const ReservationOutcome = {
  /** Written, goods held. */
  Saved: 'saved',
  /** Another order took the goods since they were read; nothing was written. */
  Taken: 'taken',
} as const;
export type ReservationOutcome = (typeof ReservationOutcome)[keyof typeof ReservationOutcome];

/** Statuses in which an order still holds its goods and can still expire. */
export const EXPIRABLE_STATUSES = ['placed', 'ready'] as const;
