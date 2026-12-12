import type { BusinessDay, Cents, Qty } from '@qb/domain';
import {
  cents,
  CASH_MOVEMENT_KINDS,
  LIFECYCLE_ACTIONS,
  LIFECYCLES,
  OFFER_PERCENT_MAX,
  OFFER_PERCENT_MIN,
  ORDER_EVENTS,
  ORDER_FULFILMENTS,
  ORDER_HOLDS,
  ORDER_STATUSES,
  PURCHASE_PAYMENTS,
  qty,
  ROLES,
  SALE_UNITS,
  SLUG_MAX,
  SLUG_PATTERN,
} from '@qb/domain';
import { z } from 'zod';

/**
 * The shapes every contract is built from. JSON carries plain integers; parsing brands them with
 * the domain's types, so a parsed value is ready for `@qb/domain` without casts.
 */

/** UUID v7, made on the device that records the fact. */
export const Id = z.uuidv7();

/** Milliseconds since the epoch (UTC). */
export const Instant = z.int().nonnegative();

export const Money = z.int().transform((value): Cents => cents(value));

export const Amount = Money.refine((value) => value >= 0, 'must not be negative');

/** Thousandths of the sale unit; a line or a purchase always moves a positive quantity. */
export const Quantity = z
  .int()
  .positive()
  .transform((value): Qty => qty(value));

/** A stock level, which is negative when more was sold than was recorded. */
export const StockLevel = z.int().transform((value): Qty => qty(value));

/** A counted quantity, which may be nothing at all. */
export const Counted = z
  .int()
  .nonnegative()
  .transform((value): Qty => qty(value));

export const BusinessDayCode = z
  .int()
  .min(2026_01_01)
  .max(9999_12_31)
  .refine((value) => {
    const date = new Date(
      Date.UTC(Math.floor(value / 10000), (Math.floor(value / 100) % 100) - 1, value % 100),
    );
    return date.getUTCDate() === value % 100;
  }, 'not a calendar day')
  // The domain makes days from instants; a day read from JSON is branded here, once checked.
  .transform((value) => value as BusinessDay);

/* The domain's own lists, so a value the domain does not know never parses. */
export const SaleUnit = z.enum(SALE_UNITS);
export const Lifecycle = z.enum(LIFECYCLES);
export const LifecycleAction = z.enum(LIFECYCLE_ACTIONS);
export const Role = z.enum(ROLES);
export const OrderStatus = z.enum(ORDER_STATUSES);
export const OrderEvent = z.enum(ORDER_EVENTS);
export const OrderHold = z.enum(ORDER_HOLDS);
export const OrderFulfilment = z.enum(ORDER_FULFILMENTS);
export const CashMovementKind = z.enum(CASH_MOVEMENT_KINDS);
export const PurchasePayment = z.enum(PURCHASE_PAYMENTS);

/** Free text people type (reasons, notes), trimmed; required ones may not be blank. */
/**
 * A product's offer: on or off, and the whole percent it takes off (kept while off, so switching
 * it back on is one tap). The server works out the offer price from it.
 */
export const Offer = z
  .object({
    active: z.boolean(),
    percent: z.int().min(OFFER_PERCENT_MIN).max(OFFER_PERCENT_MAX).nullable(),
  })
  .refine((offer) => !offer.active || offer.percent !== null, 'an offer on needs its percent');

export const Note = z.string().trim().max(500);
export const Reason = Note.min(1, 'a reason is required');

/** A Cuban mobile: 8 digits starting with 5 or 6, as the store's form accepts. */
export const Phone = z.string().regex(/^[56]\d{7}$/);

/** A product's address in the store («arroz-1-lb»): chosen when it is created, never changed. */
export const Slug = z
  .string()
  .max(SLUG_MAX)
  .regex(SLUG_PATTERN, 'lowercase letters and digits joined by hyphens');

/** One of the shared packshot illustrations (`ProductArt` in @qb/ui), by key. */
export const ArtKeyRef = z.string().max(40).regex(SLUG_PATTERN);
