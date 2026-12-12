import type { Command, CommandResult } from '@qb/contracts';
import type {
  cashCounts,
  cashMovements,
  cashSessions,
  priceChanges,
  purchaseLines,
  purchases,
  saleLines,
  sales,
  saleVoids,
  stockCounts,
  stockMovements,
  syncCommands,
} from '@qb/db';
import type {
  BusinessDay,
  Cents,
  Lifecycle,
  Offer,
  OrderFulfilment,
  OrderStatus,
  Qty,
  SaleLine,
  SaleUnit,
} from '@qb/domain';
import type { ChangedEntity } from '../../lib/change-log';

/* ---- what a push reads ---- */

/** A product's fields an edit may change; their edit times decide which edit wins. */
export const EDITABLE_FIELDS = [
  'name',
  'categoryId',
  'sku',
  'description',
  'price',
  'offer',
  'online',
  'artKey',
] as const;
export type EditableField = (typeof EDITABLE_FIELDS)[number];

/** When each field was last set, on the editing device's clock (ms). */
export type FieldTimes = Partial<Record<EditableField, number>>;

/** A product as a push sees and changes it. */
export interface ProductState {
  id: string;
  name: string;
  slug: string;
  sku: string | null;
  categoryId: string | null;
  unit: SaleUnit;
  description: string | null;
  artKey: string | null;
  lifecycle: Lifecycle;
  online: boolean;
  averageCost: Cents;
  lastCost: Cents;
  price: Cents;
  /** Projection of `offer` on `price` (`activeOfferPrice`): what the customer pays now. */
  offerPrice: Cents | null;
  offer: Offer;
  /** The stored projection, moved by this push's own facts; only costing reads it. */
  onHand: Qty;
  reserved: Qty;
  fieldTimes: FieldTimes;
  /** The version read, which the write must still find; none for a product this push creates. */
  rev: number | undefined;
}

export interface SaleState {
  id: string;
  lines: SaleLine[];
  total: Cents;
  voided: boolean;
}

export interface OrderLineState {
  productId: string;
  name: string;
  qty: Qty;
  unitPrice: Cents;
}

export interface OrderState {
  id: string;
  code: string;
  status: OrderStatus;
  fulfilment: OrderFulfilment;
  /** Goods and fees: what the customer pays when the order is collected. */
  total: Cents;
  rev: number;
  lines: OrderLineState[];
}

/** The shop's settings a push applies. */
export interface ShopRules {
  timeZone: string;
  /** What the very first till session opens with. */
  initialCash: Cents;
}

export interface TimedCash {
  amount: Cents;
  at: number;
}

export interface TimedCashCount {
  counted: Cents;
  at: number;
}

/** What a day's closing needs, for the days a push does not touch. */
export interface TillSummary {
  /** The latest count, if any, and what moved after it. */
  lastCount: Cents | null;
  movedAfterCount: Cents;
  movedTotal: Cents;
}

/** A till session as a push folds it. */
export interface TillDay {
  day: BusinessDay;
  /** The session before the earliest day this push touches: its opening is kept as stored. */
  anchor: boolean;
  /** The opening stored; undefined for a session this push opens. */
  storedOpening: Cents | undefined;
  /** The opening after the fold. */
  opening: Cents;
  openedAt: number;
  /** Every fact of the day, for the days this push touches. */
  facts?: { movements: TimedCash[]; counts: TimedCashCount[] };
  summary?: TillSummary;
}

/** What the first read needs: everything the commands name, before any product. */
export interface ContextNeeds {
  commandIds: string[];
  saleIds: string[];
  orderIds: string[];
  categoryIds: string[];
  /** Ids of purchases, counts and cash movements the commands would create. */
  factIds: string[];
  skus: string[];
  slugBases: string[];
}

/** What the first read gives. */
export interface PushContext {
  rules: ShopRules;
  /** Results of the commands already received, by command id. */
  stored: Map<string, CommandResult>;
  tillVersion: number;
  sales: Map<string, SaleState>;
  orders: Map<string, OrderState>;
  categories: Set<string>;
  /** Fact ids already used: a second command reusing one is refused. */
  takenIds: Set<string>;
  /** Product id by SKU, for the SKUs the commands set. */
  skuOwners: Map<string, string>;
  /** Slugs already used among those new products would take. */
  slugs: Set<string>;
}

/** What the second read needs: the products, and the till from the earliest day touched. */
export interface StateNeeds {
  productIds: string[];
  tillDays: BusinessDay[];
}

export interface PushState {
  products: Map<string, ProductState>;
  /**
   * Sessions in day order: the one before the earliest day touched (kept as stored, the anchor),
   * if any, then every one after it.
   */
  till: TillDay[];
}

/* ---- what a push writes ---- */

export type NewSyncCommand = typeof syncCommands.$inferInsert;
export type NewPriceChange = typeof priceChanges.$inferInsert;
export type NewStockMovement = typeof stockMovements.$inferInsert;
export type NewStockCount = typeof stockCounts.$inferInsert;
export type NewSale = typeof sales.$inferInsert;
export type NewSaleLine = typeof saleLines.$inferInsert;
export type NewSaleVoid = typeof saleVoids.$inferInsert;
export type NewPurchase = typeof purchases.$inferInsert;
export type NewPurchaseLine = typeof purchaseLines.$inferInsert;
export type NewCashSession = typeof cashSessions.$inferInsert;
export type NewCashMovement = typeof cashMovements.$inferInsert;
export type NewCashCount = typeof cashCounts.$inferInsert;

export interface OrderUpdate {
  id: string;
  status: OrderStatus;
  saleId: string | null;
  /** The version read, which the write must still find. */
  rev: number;
}

/** Everything one push writes, in one batch: all of it lands, or none. */
export interface PushWrites {
  now: number;
  deviceId: string;
  commands: NewSyncCommand[];
  /** Products created or changed, in their final state (created ones have no `rev`). */
  products: ProductState[];
  /** Products whose stock facts changed: their projection is rebuilt from the facts. */
  restock: string[];
  priceChanges: NewPriceChange[];
  stockMovements: NewStockMovement[];
  stockCounts: NewStockCount[];
  sales: NewSale[];
  saleLines: NewSaleLine[];
  saleVoids: NewSaleVoid[];
  purchases: NewPurchase[];
  purchaseLines: NewPurchaseLine[];
  orders: OrderUpdate[];
  /** Present when the till changed: its version read, and what to write. */
  till:
    | {
        version: number;
        sessions: NewCashSession[];
        openings: { day: BusinessDay; opening: Cents }[];
        movements: NewCashMovement[];
        counts: NewCashCount[];
      }
    | undefined;
  changes: { entity: ChangedEntity; id: string }[];
}

/** How a push's batch ended. */
export const CommitOutcome = {
  Saved: 'saved',
  /** Something it read changed meanwhile (or a fact id was taken): read again and retry. */
  Conflict: 'conflict',
} as const;
export type CommitOutcome = (typeof CommitOutcome)[keyof typeof CommitOutcome];

/** One command of a given type. */
export type CommandOf<T extends Command['type']> = Extract<Command, { type: T }>;
