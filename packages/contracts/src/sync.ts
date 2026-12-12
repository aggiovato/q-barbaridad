import { z } from 'zod';
import {
  Amount,
  BusinessDayCode,
  CashMovementKind,
  Counted,
  Id,
  Instant,
  Lifecycle,
  LifecycleAction,
  Money,
  Note,
  Offer,
  OrderEvent,
  OrderFulfilment,
  OrderHold,
  OrderStatus,
  PurchasePayment,
  Quantity,
  Reason,
  Role,
  SaleUnit,
  ArtKeyRef,
  Slug,
  StockLevel,
} from './primitives';

/**
 * ERP sync. A device records commands in its outbox while offline and pushes them in order; each
 * carries its own id, so a resend gets the stored result instead of a second effect. Commands say
 * what happened (a sale, a count at a moment), never what a figure became: stock and cash are
 * built from facts, so two devices selling at once both count. `at` is when it happened on the
 * device; the server derives the business day from it. Pull returns what changed since a cursor.
 */

const command = <T extends string, P extends z.ZodType>(type: T, payload: P) =>
  z.object({ id: Id, type: z.literal(type), at: Instant, payload });

const line = z.object({ productId: Id, qty: Quantity });

const productName = z.string().trim().min(1).max(120);
const sku = z.string().trim().max(40).nullable();

/** The fields an edit may change. Only the ones sent change: the latest edit wins field by field. */
const ProductFields = z.object({
  name: productName,
  categoryId: Id.nullable(),
  sku,
  description: Note.nullable(),
  price: Amount,
  offer: Offer,
  /**
   * Superseded by `offer`: devices still on the release before percents send the offer as a
   * price, which the server reads as the percent it stands for. Drop once no device sends it.
   */
  offerPrice: Amount.nullable().optional(),
  online: z.boolean(),
  /** The illustration shown while there is no photo; null for the category's default. */
  artKey: ArtKeyRef.nullable(),
});

export const Command = z.discriminatedUnion('type', [
  /**
   * Each line carries the price the device charged: the money in the till is what the customer
   * paid, even when the price changed on another device while this one was offline.
   */
  command(
    'sale.register',
    z.object({
      saleId: Id,
      lines: z
        .array(line.extend({ unitPrice: Amount }))
        .min(1)
        .max(200),
    }),
  ),
  command('sale.void', z.object({ saleId: Id, reason: Reason })),
  command(
    'purchase.register',
    z.object({
      purchaseId: Id,
      supplier: Note.optional(),
      paidFrom: PurchasePayment,
      lines: z
        .array(line.extend({ unitCost: Amount }))
        .min(1)
        .max(200),
    }),
  ),
  /** What was on the shelf at `at`; the server never turns it into a delta on arrival. */
  command(
    'stock.count',
    z.object({ countId: Id, productId: Id, counted: Counted, note: Note.optional() }),
  ),
  command('stock.waste', z.object({ productId: Id, qty: Quantity, reason: Reason })),
  command(
    'product.create',
    ProductFields.extend({
      productId: Id,
      unit: SaleUnit,
      openingStock: Counted,
      cost: Amount,
      /** The slug the person chose (suggested from the name); without one the server makes it. */
      slug: Slug.optional(),
      artKey: ArtKeyRef.nullable().default(null),
      /** Older devices send no `offer` (see `offerPrice`). */
      offer: Offer.optional(),
    }),
  ),
  command(
    'product.edit',
    ProductFields.partial()
      .extend({ productId: Id })
      .refine((edit) => Object.keys(edit).length > 1, 'an edit changes at least one field'),
  ),
  command('product.lifecycle', z.object({ productId: Id, action: LifecycleAction })),
  command(
    'cash.movement',
    z.object({
      movementId: Id,
      kind: CashMovementKind.extract(['withdrawal', 'deposit', 'correction']),
      amount: Money,
      reason: Note.optional(),
    }),
  ),
  command('cash.count', z.object({ countId: Id, counted: Amount, note: Note.optional() })),
  /** Expiry is the server's own decision, at the hold's end; devices never send it. */
  command('order.transition', z.object({ orderId: Id, event: OrderEvent.exclude(['expire']) })),
]);

export const PushRequest = z.object({
  deviceId: Id,
  commands: z.array(Command).min(1).max(100),
});

/** Per command: applied, or rejected with the domain error code (no retry will change it). */
export const CommandResult = z.discriminatedUnion('status', [
  z.object({ id: Id, status: z.literal('applied') }),
  z.object({ id: Id, status: z.literal('rejected'), code: z.string(), message: z.string() }),
]);

export const PushResponse = z.object({ results: z.array(CommandResult) });

export const PullRequest = z.object({
  /**
   * The cursor of the device's last pull. Absent on a first sync, which gets a snapshot. A cursor
   * of 0 is a real one: nothing had changed yet when the device last pulled.
   */
  since: z.int().nonnegative().optional(),
  limit: z.int().min(1).max(1000).default(500),
  /**
   * The business day of the best sellers the device holds. When it is not today the reply brings
   * today's: they change once a day, so the counter's grid keeps its places all day.
   */
  ranked: BusinessDayCode.optional(),
});

/**
 * The products sold most often in the five weeks before `day` (today not counted), most first:
 * only active products, each counted once per sale that was not voided. Ranked on the server, so
 * every device shows the same grid whatever sales it holds.
 */
export const TopSellers = z.object({
  day: BusinessDayCode,
  productIds: z.array(Id).max(50),
});

/* ---- what a device pulls: the server's current rows, money and quantities already branded ---- */

export const CategoryRow = z.object({
  id: Id,
  name: z.string(),
  slug: z.string(),
  sort: z.int(),
  online: z.boolean(),
});

export const ProductRow = z.object({
  id: Id,
  name: z.string(),
  slug: z.string(),
  categoryId: Id.nullable(),
  sku: z.string().nullable(),
  unit: SaleUnit,
  description: z.string().nullable(),
  lifecycle: Lifecycle,
  online: z.boolean(),
  /** Costs reach only an owner's device. */
  averageCost: Amount.optional(),
  lastCost: Amount.optional(),
  price: Amount,
  /** What the customer pays while the offer is on; null when it is off. */
  offerPrice: Amount.nullable(),
  offer: Offer,
  /** May be negative until someone recounts. */
  onHand: StockLevel,
  reserved: Counted,
  imageUrl: z.url().nullable(),
  artKey: z.string().nullable(),
  rev: z.int().nonnegative(),
});

export const UserRow = z.object({
  id: Id,
  displayName: z.string(),
  role: Role,
  disabled: z.boolean(),
});

export const OrderRow = z.object({
  id: Id,
  code: z.string(),
  status: OrderStatus,
  hold: OrderHold,
  fulfilment: OrderFulfilment,
  customerName: z.string(),
  customerPhone: z.string(),
  deliveryAddress: z.string().nullable(),
  note: z.string().nullable(),
  total: Amount,
  createdAt: Instant,
  expiresAt: Instant,
  lines: z.array(
    z.object({ productId: Id, name: z.string(), qty: Quantity, unitPrice: Amount, amount: Amount }),
  ),
});

export const SaleRow = z.object({
  id: Id,
  soldAt: Instant,
  day: BusinessDayCode,
  total: Amount,
  /** At the average cost of the moment; reaches only an owner's device. */
  cost: Amount.optional(),
  byUser: Id,
  voided: z.object({ reason: z.string(), at: Instant }).nullable(),
  lines: z.array(
    z.object({ productId: Id, name: z.string(), qty: Quantity, unitPrice: Amount, amount: Amount }),
  ),
});

export const CashDayRow = z.object({
  day: BusinessDayCode,
  opening: Money,
  /** What the till should hold now: the latest count plus what moved after it. */
  expected: Money,
  lastCount: Amount.nullable(),
  closedAt: Instant.nullable(),
});

export const SettingsRow = z.object({
  shopName: z.string(),
  timeZone: z.string(),
  minMarginBp: z.int().nonnegative(),
  orderHoldMinutes: z.int().positive(),
  fullDayFee: Amount.nullable(),
  deliveryFee: Amount.nullable(),
});

/**
 * Changed rows by entity, each the whole current row (a device replaces what it has). Costs,
 * users and the till reach only an owner's device. `more` asks for another pull at `cursor`.
 */
export const PullResponse = z.object({
  cursor: z.int().nonnegative(),
  more: z.boolean(),
  changes: z
    .object({
      categories: z.array(CategoryRow),
      products: z.array(ProductRow),
      users: z.array(UserRow),
      orders: z.array(OrderRow),
      sales: z.array(SaleRow),
      cashDays: z.array(CashDayRow),
      settings: SettingsRow,
    })
    .partial(),
  /** Only when the request's `ranked` is not today. */
  topSellers: TopSellers.optional(),
});

export type Command = z.infer<typeof Command>;
/** A command as a device writes it, before parsing brands its numbers. */
export type CommandInput = z.input<typeof Command>;
export type CommandType = Command['type'];
export type PushRequest = z.infer<typeof PushRequest>;
export type CommandResult = z.infer<typeof CommandResult>;
export type PushResponse = z.infer<typeof PushResponse>;
export type PullRequest = z.infer<typeof PullRequest>;
export type PullResponse = z.infer<typeof PullResponse>;
export type CategoryRow = z.infer<typeof CategoryRow>;
export type UserRow = z.infer<typeof UserRow>;
export type OrderRow = z.infer<typeof OrderRow>;
export type SaleRow = z.infer<typeof SaleRow>;
export type CashDayRow = z.infer<typeof CashDayRow>;
export type SettingsRow = z.infer<typeof SettingsRow>;
export type ProductRow = z.infer<typeof ProductRow>;
export type TopSellers = z.infer<typeof TopSellers>;
