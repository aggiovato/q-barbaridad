import { z } from 'zod';
import {
  Amount,
  Counted,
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

export const StoreCategory = z.object({ slug: z.string(), name: z.string() });

export const StoreProduct = z.object({
  id: Id,
  slug: z.string(),
  name: z.string(),
  category: StoreCategory.nullable(),
  unit: SaleUnit,
  description: z.string().nullable(),
  price: Amount,
  /** The list price while an offer runs. */
  listPrice: Amount.nullable(),
  /** The photo (large), or none: the store draws the illustration then. */
  imageUrl: z.url().nullable(),
  /**
   * Both sizes of the photo for `srcset`, made by the API so the store needs no rule for it.
   * Absent from an API one release behind (a store preview reads production's): no photo then.
   */
  imageSrcSet: z.string().nullable().default(null),
  artKey: z.string().nullable(),
  available: z.boolean(),
  /**
   * How much is left (thousandths of the unit) only when little is, so the store can say
   * «Quedan 3» and cap the basket; null while there is plenty. Never the full stock figure.
   */
  left: Counted.nullable(),
  /** Among the shop's best sellers lately (the ranking the ERP's quick-sale grid uses). */
  popular: z.boolean(),
  /**
   * Its place among them, 1 for the best seller; null outside the list. Absent from an API one
   * release behind (a store preview reads production's).
   */
  rank: z.int().positive().nullable().default(null),
});

/** Everything the store's pages are drawn from: the categories in order and what is on sale. */
export const StoreCatalog = z.object({
  categories: z.array(StoreCategory),
  products: z.array(StoreProduct),
});

/**
 * One product's page, on sale or not: a link shared before it was paused or retired still
 * opens it, saying it is no longer available.
 */
export const StoreProductPage = z.object({ product: StoreProduct, onSale: z.boolean() });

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

export type StoreCategory = z.infer<typeof StoreCategory>;
export type StoreProduct = z.infer<typeof StoreProduct>;
export type StoreCatalog = z.infer<typeof StoreCatalog>;
export type StoreProductPage = z.infer<typeof StoreProductPage>;
export type PlaceOrder = z.infer<typeof PlaceOrder>;
export type PlacedOrder = z.infer<typeof PlacedOrder>;
export type OrderShort = z.infer<typeof OrderShort>;
export type OrderView = z.infer<typeof OrderView>;
export type OrderLookup = z.infer<typeof OrderLookup>;
