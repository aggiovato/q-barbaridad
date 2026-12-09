import { z } from 'zod';
import {
  Amount,
  Id,
  Instant,
  Note,
  OrderFulfilment,
  OrderHold,
  OrderStatus,
  Phone,
  Quantity,
  SaleUnit,
} from './primitives';

/** What the public store reads and sends: the catalogue, placing an order and looking it up. */

export const StoreProduct = z.object({
  id: Id,
  slug: z.string(),
  name: z.string(),
  category: z.string().nullable(),
  unit: SaleUnit,
  price: Amount,
  /** The list price while an offer runs. */
  listPrice: Amount.nullable(),
  imageUrl: z.url().nullable(),
  artKey: z.string().nullable(),
  /** Never the stock figure itself: the store only says whether it can be ordered. */
  available: z.boolean(),
});

export const PlaceOrder = z
  .object({
    /** Made by the browser, so a resent request returns the same order. */
    id: Id,
    customerName: z.string().trim().min(2).max(80),
    customerPhone: Phone,
    hold: OrderHold,
    fulfilment: OrderFulfilment,
    deliveryAddress: z.string().trim().max(200).optional(),
    note: Note.optional(),
    lines: z
      .array(z.object({ productId: Id, qty: Quantity }))
      .min(1)
      .max(50),
  })
  .refine((order) => order.fulfilment === 'pickup' || !!order.deliveryAddress, {
    path: ['deliveryAddress'],
    message: 'a delivery needs an address',
  });

export const PlacedOrder = z.object({
  code: z.string().regex(/^QB_\d{4}[A-Z]{2}$/),
  /** Goes in the customer's link; with the code it opens the order. */
  lookupSecret: z.string().min(16),
  status: OrderStatus,
  goods: Amount,
  holdFee: Amount,
  deliveryFee: Amount,
  total: Amount,
  expiresAt: Instant,
});

/**
 * 409 when the shop cannot hold every line: nothing was reserved, and each short line says what is
 * left, so the customer can adjust and send it again.
 */
export const OrderShort = z.object({
  code: z.literal('short'),
  short: z.array(z.object({ productId: Id, available: z.int().nonnegative() })),
});

/** What the customer sees of an order they looked up. */
export const OrderView = z.object({
  code: z.string(),
  status: OrderStatus,
  hold: OrderHold,
  fulfilment: OrderFulfilment,
  lines: z.array(
    z.object({
      name: z.string(),
      unit: SaleUnit,
      qty: Quantity,
      unitPrice: Amount,
      amount: Amount,
    }),
  ),
  goods: Amount,
  holdFee: Amount,
  deliveryFee: Amount,
  total: Amount,
  createdAt: Instant,
  expiresAt: Instant,
});

/** Looking an order up needs the secret from the link or the last four digits of the phone. */
export const OrderLookup = z.union([
  z.object({ code: z.string(), secret: z.string().min(16) }),
  z.object({ code: z.string(), phoneLast4: z.string().regex(/^\d{4}$/) }),
]);

export type StoreProduct = z.infer<typeof StoreProduct>;
export type PlaceOrder = z.infer<typeof PlaceOrder>;
export type PlacedOrder = z.infer<typeof PlacedOrder>;
export type OrderShort = z.infer<typeof OrderShort>;
export type OrderView = z.infer<typeof OrderView>;
export type OrderLookup = z.infer<typeof OrderLookup>;
