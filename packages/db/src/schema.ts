import type {
  CashMovementKind,
  Lifecycle,
  OrderFulfilment,
  OrderHold,
  OrderStatus,
  PurchasePayment,
  Role,
  SaleUnit,
  StockReason,
} from '@qb/domain';
import {
  CASH_MOVEMENT_KINDS,
  LIFECYCLES,
  ORDER_FULFILMENTS,
  ORDER_HOLDS,
  ORDER_STATUSES,
  PURCHASE_PAYMENTS,
  ROLES,
  SALE_UNITS,
  STOCK_REASONS,
} from '@qb/domain';
import { sql } from 'drizzle-orm';
import { check, index, integer, sqliteTable, text, uniqueIndex } from 'drizzle-orm/sqlite-core';

/**
 * The shop's D1 schema. Conventions:
 * - ids are UUID v7 text, made on the device that records the fact (offline, no collisions);
 * - times are integer milliseconds since the epoch (UTC); business days are YYYYMMDD integers;
 * - money is integer cents (`*_cents`) and quantities integer thousandths (`*_milli`);
 * - fact tables (movements, sales, purchases, counts, price changes) are insert-only: a mistake is
 *   fixed by a new fact. Columns marked «projection» are kept in step in the same batch as the
 *   facts that change them, and can be rebuilt from those facts.
 * Enum columns carry a CHECK built from the domain's own lists, so the database refuses what the
 * domain would and the two cannot drift.
 */

const id = () => text('id').primaryKey();
const at = (name: string) => integer(name).notNull();
const inList = (column: string, values: readonly string[]) =>
  sql.raw(`${column} IN (${values.map((value) => `'${value}'`).join(', ')})`);

/* ---- people and devices ---- */

export const users = sqliteTable(
  'users',
  {
    id: id(),
    username: text('username').notNull(),
    displayName: text('display_name').notNull(),
    role: text('role').$type<Role>().notNull(),
    /** HMAC-SHA256(pepper, PBKDF2 key the device derived), base64. */
    passwordHash: text('password_hash').notNull(),
    passwordSalt: text('password_salt').notNull(),
    iterations: integer('iterations').notNull(),
    disabledAt: integer('disabled_at'),
    createdAt: at('created_at'),
  },
  (t) => [uniqueIndex('users_username').on(t.username), check('users_role', inList('role', ROLES))],
);

export const devices = sqliteTable('devices', {
  id: id(),
  label: text('label').notNull(),
  firstSeenAt: at('first_seen_at'),
  lastSyncAt: integer('last_sync_at'),
});

export const sessions = sqliteTable(
  'sessions',
  {
    id: id(),
    /** SHA-256 of the cookie token; the token itself is never stored. */
    tokenHash: text('token_hash').notNull(),
    userId: text('user_id')
      .notNull()
      .references(() => users.id),
    deviceId: text('device_id')
      .notNull()
      .references(() => devices.id),
    createdAt: at('created_at'),
    expiresAt: at('expires_at'),
    lastSeenAt: at('last_seen_at'),
    revokedAt: integer('revoked_at'),
  },
  (t) => [uniqueIndex('sessions_token_hash').on(t.tokenHash), index('sessions_user').on(t.userId)],
);

/** Failed sign-ins, for the per-user and per-IP back-off. Pruned after a day. */
export const authAttempts = sqliteTable(
  'auth_attempts',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    key: text('key').notNull(),
    at: at('at'),
  },
  (t) => [index('auth_attempts_key_at').on(t.key, t.at)],
);

/* ---- catalogue ---- */

export const categories = sqliteTable(
  'categories',
  {
    id: id(),
    name: text('name').notNull(),
    slug: text('slug').notNull(),
    sort: integer('sort').notNull().default(0),
    online: integer('online', { mode: 'boolean' }).notNull().default(true),
    rev: integer('rev').notNull().default(0),
  },
  (t) => [uniqueIndex('categories_slug').on(t.slug)],
);

export const products = sqliteTable(
  'products',
  {
    id: id(),
    name: text('name').notNull(),
    slug: text('slug').notNull(),
    sku: text('sku'),
    categoryId: text('category_id').references(() => categories.id),
    unit: text('unit').$type<SaleUnit>().notNull(),
    description: text('description'),
    /** R2 key of the photo, if any. */
    imageKey: text('image_key'),
    /** Illustrated packshot key, for products drawn in the logo's style. */
    artKey: text('art_key'),
    lifecycle: text('lifecycle').$type<Lifecycle>().notNull().default('active'),
    /** Offered in the online store (a product can be sold at the counter only). */
    online: integer('online', { mode: 'boolean' }).notNull().default(true),
    /** Projection: weighted average cost, what sales record. */
    averageCostCents: integer('average_cost_cents').notNull(),
    /** Projection: the latest purchase cost, what prices and margins are set from. */
    lastCostCents: integer('last_cost_cents').notNull(),
    /** Projection: the current sale price. */
    priceCents: integer('price_cents').notNull(),
    /**
     * Projection: the offer price while the offer is on (the list price stays in `price_cents`),
     * worked out from `offer_percent` by `offerPriceFor`, so readers never need the rule.
     */
    offerPriceCents: integer('offer_price_cents'),
    /** The whole percent the offer takes off; kept while it is off, for switching it back on. */
    offerPercent: integer('offer_percent'),
    /** Whether the offer is on. */
    offerActive: integer('offer_active', { mode: 'boolean' }).notNull().default(false),
    /** Projection: Σ stock movements. */
    stockOnHandMilli: integer('stock_on_hand_milli').notNull().default(0),
    /** Projection: what open online orders hold. */
    reservedMilli: integer('reserved_milli').notNull().default(0),
    /**
     * JSON: when each editable field was last set, on the editing device's clock. An edit that
     * arrives late changes only the fields nobody set after it (last writer wins, field by field).
     */
    fieldTimes: text('field_times').$type<string>().notNull().default('{}'),
    /** Server version, raised on every change, for sync. */
    rev: integer('rev').notNull().default(0),
    createdAt: at('created_at'),
    updatedAt: at('updated_at'),
  },
  (t) => [
    uniqueIndex('products_slug').on(t.slug),
    uniqueIndex('products_sku').on(t.sku),
    index('products_category').on(t.categoryId),
    check('products_unit', inList('unit', SALE_UNITS)),
    check('products_lifecycle', inList('lifecycle', LIFECYCLES)),
    check(
      'products_money',
      sql`average_cost_cents >= 0 AND last_cost_cents >= 0 AND price_cents >= 0 AND (offer_price_cents IS NULL OR offer_price_cents >= 0)`,
    ),
    check('products_reserved', sql`reserved_milli >= 0`),
  ],
);

export const priceChanges = sqliteTable(
  'price_changes',
  {
    id: id(),
    productId: text('product_id')
      .notNull()
      .references(() => products.id),
    averageCostCents: integer('average_cost_cents').notNull(),
    lastCostCents: integer('last_cost_cents').notNull(),
    priceCents: integer('price_cents').notNull(),
    reason: text('reason').$type<'edit' | 'purchase'>().notNull(),
    refId: text('ref_id'),
    effectiveAt: at('effective_at'),
    byUser: text('by_user')
      .notNull()
      .references(() => users.id),
    deviceId: text('device_id')
      .notNull()
      .references(() => devices.id),
  },
  (t) => [
    index('price_changes_product_at').on(t.productId, t.effectiveAt),
    check('price_changes_reason', inList('reason', ['edit', 'purchase'])),
  ],
);

export const stockMovements = sqliteTable(
  'stock_movements',
  {
    id: id(),
    productId: text('product_id')
      .notNull()
      .references(() => products.id),
    deltaMilli: integer('delta_milli').notNull(),
    reason: text('reason').$type<StockReason>().notNull(),
    refId: text('ref_id'),
    note: text('note'),
    at: at('at'),
    byUser: text('by_user').references(() => users.id),
    deviceId: text('device_id').references(() => devices.id),
  },
  (t) => [
    index('stock_movements_product_at').on(t.productId, t.at),
    check('stock_movements_reason', inList('reason', STOCK_REASONS)),
    check('stock_movements_delta', sql`delta_milli <> 0`),
  ],
);

/** What was on the shelf at a moment; stock is the latest count plus the movements after it. */
export const stockCounts = sqliteTable(
  'stock_counts',
  {
    id: id(),
    productId: text('product_id')
      .notNull()
      .references(() => products.id),
    countedMilli: integer('counted_milli').notNull(),
    /** When it was counted, on the device's clock: what orders it against the movements. */
    at: at('at'),
    note: text('note'),
    byUser: text('by_user')
      .notNull()
      .references(() => users.id),
    deviceId: text('device_id')
      .notNull()
      .references(() => devices.id),
  },
  (t) => [
    index('stock_counts_product_at').on(t.productId, t.at),
    check('stock_counts_counted', sql`counted_milli >= 0`),
  ],
);

/* ---- till ---- */

/**
 * One till session per business day, keyed by the day itself: two devices that open the day
 * offline name the same session, so their sales meet instead of colliding.
 */
export const cashSessions = sqliteTable('cash_sessions', {
  businessDay: integer('business_day').primaryKey(),
  /**
   * Projection: what the previous day closed with (the till is never emptied). Recomputed when
   * an earlier day's facts arrive late.
   */
  openingBalanceCents: integer('opening_balance_cents').notNull(),
  openedAt: at('opened_at'),
  closedAt: integer('closed_at'),
  closedBy: text('closed_by').references(() => users.id),
});

export const cashMovements = sqliteTable(
  'cash_movements',
  {
    id: id(),
    businessDay: integer('business_day')
      .notNull()
      .references(() => cashSessions.businessDay),
    kind: text('kind').$type<CashMovementKind>().notNull(),
    /** Signed: money in is positive, money out negative. */
    amountCents: integer('amount_cents').notNull(),
    refId: text('ref_id'),
    reason: text('reason'),
    at: at('at'),
    byUser: text('by_user').references(() => users.id),
    deviceId: text('device_id').references(() => devices.id),
  },
  (t) => [
    index('cash_movements_day').on(t.businessDay),
    check('cash_movements_kind', inList('kind', CASH_MOVEMENT_KINDS)),
    check('cash_movements_amount', sql`amount_cents <> 0`),
    check(
      'cash_movements_reason',
      sql`kind NOT IN ('withdrawal', 'correction') OR coalesce(length(trim(reason)), 0) > 0`,
    ),
  ],
);

export const cashCounts = sqliteTable(
  'cash_counts',
  {
    id: id(),
    businessDay: integer('business_day')
      .notNull()
      .references(() => cashSessions.businessDay),
    countedCents: integer('counted_cents').notNull(),
    expectedCents: integer('expected_cents').notNull(),
    note: text('note'),
    at: at('at'),
    byUser: text('by_user')
      .notNull()
      .references(() => users.id),
  },
  (t) => [
    index('cash_counts_day').on(t.businessDay),
    check('cash_counts_counted', sql`counted_cents >= 0`),
  ],
);

/* ---- online orders ---- */

export const customerOrders = sqliteTable(
  'customer_orders',
  {
    id: id(),
    /** QB_0001AA, written from `seq` with @qb/domain's orderCode. */
    code: text('code').notNull(),
    seq: integer('seq').notNull(),
    /** Random secret in the customer's link: the code alone is guessable. */
    lookupSecret: text('lookup_secret').notNull(),
    status: text('status').$type<OrderStatus>().notNull().default('placed'),
    hold: text('hold').$type<OrderHold>().notNull(),
    fulfilment: text('fulfilment').$type<OrderFulfilment>().notNull(),
    customerName: text('customer_name').notNull(),
    customerPhone: text('customer_phone').notNull(),
    deliveryAddress: text('delivery_address'),
    note: text('note'),
    goodsCents: integer('goods_cents').notNull(),
    holdFeeCents: integer('hold_fee_cents').notNull().default(0),
    deliveryFeeCents: integer('delivery_fee_cents').notNull().default(0),
    totalCents: integer('total_cents').notNull(),
    createdAt: at('created_at'),
    expiresAt: at('expires_at'),
    /** The sale the order became when picked up or delivered. */
    saleId: text('sale_id'),
    rev: integer('rev').notNull().default(0),
  },
  (t) => [
    uniqueIndex('customer_orders_code').on(t.code),
    uniqueIndex('customer_orders_seq').on(t.seq),
    index('customer_orders_status_expires').on(t.status, t.expiresAt),
    index('customer_orders_phone').on(t.customerPhone),
    check('customer_orders_status', inList('status', ORDER_STATUSES)),
    check('customer_orders_hold', inList('hold', ORDER_HOLDS)),
    check('customer_orders_fulfilment', inList('fulfilment', ORDER_FULFILMENTS)),
    check(
      'customer_orders_address',
      sql`fulfilment = 'pickup' OR coalesce(length(trim(delivery_address)), 0) > 0`,
    ),
    check(
      'customer_orders_total',
      sql`total_cents = goods_cents + hold_fee_cents + delivery_fee_cents`,
    ),
  ],
);

export const orderLines = sqliteTable(
  'order_lines',
  {
    id: id(),
    orderId: text('order_id')
      .notNull()
      .references(() => customerOrders.id),
    productId: text('product_id')
      .notNull()
      .references(() => products.id),
    nameSnapshot: text('name_snapshot').notNull(),
    qtyMilli: integer('qty_milli').notNull(),
    unitPriceCents: integer('unit_price_cents').notNull(),
    amountCents: integer('amount_cents').notNull(),
  },
  (t) => [index('order_lines_order').on(t.orderId), check('order_lines_qty', sql`qty_milli > 0`)],
);

/* ---- sales ---- */

export const sales = sqliteTable(
  'sales',
  {
    id: id(),
    soldAt: at('sold_at'),
    businessDay: integer('business_day')
      .notNull()
      .references(() => cashSessions.businessDay),
    totalCents: integer('total_cents').notNull(),
    /** At the average cost of the moment, so profit reports are true. */
    costCents: integer('cost_cents').notNull(),
    method: text('method').$type<'cash'>().notNull().default('cash'),
    orderId: text('order_id').references(() => customerOrders.id),
    byUser: text('by_user')
      .notNull()
      .references(() => users.id),
    deviceId: text('device_id')
      .notNull()
      .references(() => devices.id),
  },
  (t) => [
    index('sales_day').on(t.businessDay),
    uniqueIndex('sales_order').on(t.orderId),
    check('sales_method', inList('method', ['cash'])),
  ],
);

export const saleLines = sqliteTable(
  'sale_lines',
  {
    id: id(),
    saleId: text('sale_id')
      .notNull()
      .references(() => sales.id),
    productId: text('product_id')
      .notNull()
      .references(() => products.id),
    nameSnapshot: text('name_snapshot').notNull(),
    unit: text('unit').$type<SaleUnit>().notNull(),
    qtyMilli: integer('qty_milli').notNull(),
    unitPriceCents: integer('unit_price_cents').notNull(),
    unitCostCents: integer('unit_cost_cents').notNull(),
    amountCents: integer('amount_cents').notNull(),
    costCents: integer('cost_cents').notNull(),
  },
  (t) => [
    index('sale_lines_sale').on(t.saleId),
    index('sale_lines_product').on(t.productId),
    check('sale_lines_qty', sql`qty_milli > 0`),
  ],
);

export const saleVoids = sqliteTable(
  'sale_voids',
  {
    id: id(),
    saleId: text('sale_id')
      .notNull()
      .references(() => sales.id),
    reason: text('reason').notNull(),
    at: at('at'),
    byUser: text('by_user')
      .notNull()
      .references(() => users.id),
    deviceId: text('device_id')
      .notNull()
      .references(() => devices.id),
  },
  (t) => [
    uniqueIndex('sale_voids_sale').on(t.saleId),
    check('sale_voids_reason', sql`coalesce(length(trim(reason)), 0) > 0`),
  ],
);

/* ---- purchases ---- */

export const purchases = sqliteTable(
  'purchases',
  {
    id: id(),
    purchasedAt: at('purchased_at'),
    supplier: text('supplier'),
    paidFrom: text('paid_from').$type<PurchasePayment>().notNull(),
    totalCents: integer('total_cents').notNull(),
    note: text('note'),
    byUser: text('by_user')
      .notNull()
      .references(() => users.id),
    deviceId: text('device_id')
      .notNull()
      .references(() => devices.id),
  },
  (t) => [
    index('purchases_at').on(t.purchasedAt),
    check('purchases_paid_from', inList('paid_from', PURCHASE_PAYMENTS)),
  ],
);

export const purchaseLines = sqliteTable(
  'purchase_lines',
  {
    id: id(),
    purchaseId: text('purchase_id')
      .notNull()
      .references(() => purchases.id),
    productId: text('product_id')
      .notNull()
      .references(() => products.id),
    nameSnapshot: text('name_snapshot').notNull(),
    qtyMilli: integer('qty_milli').notNull(),
    unitCostCents: integer('unit_cost_cents').notNull(),
    amountCents: integer('amount_cents').notNull(),
  },
  (t) => [
    index('purchase_lines_purchase').on(t.purchaseId),
    check('purchase_lines_qty', sql`qty_milli > 0`),
    check('purchase_lines_cost', sql`unit_cost_cents >= 0`),
  ],
);

/* ---- shop and sync ---- */

/** One row of shop settings; facts the owner has yet to give stay null. */
export const settings = sqliteTable(
  'settings',
  {
    id: integer('id').primaryKey(),
    shopName: text('shop_name').notNull().default('Q’Barbaridad'),
    address: text('address'),
    hours: text('hours'),
    whatsapp: text('whatsapp'),
    timeZone: text('time_zone').notNull().default('America/Havana'),
    minMarginBp: integer('min_margin_bp').notNull().default(0),
    orderHoldMinutes: integer('order_hold_minutes').notNull().default(180),
    fullDayFeeCents: integer('full_day_fee_cents'),
    deliveryFeeCents: integer('delivery_fee_cents'),
    initialCashCents: integer('initial_cash_cents').notNull().default(0),
    rev: integer('rev').notNull().default(0),
  },
  () => [check('settings_single_row', sql`id = 1`)],
);

/**
 * Named counters, bumped atomically with UPDATE … RETURNING: `order` numbers online orders; `till`
 * is the till's version, raised by every sync that changes it, so two never fold it at once.
 */
export const counters = sqliteTable('counters', {
  name: text('name').primaryKey(),
  value: integer('value').notNull(),
});

/** Every sync command received, by its id: a resent command returns its stored result. */
export const syncCommands = sqliteTable(
  'sync_commands',
  {
    id: id(),
    type: text('type').notNull(),
    userId: text('user_id')
      .notNull()
      .references(() => users.id),
    deviceId: text('device_id')
      .notNull()
      .references(() => devices.id),
    clientAt: at('client_at'),
    serverAt: at('server_at'),
    status: text('status').$type<'applied' | 'rejected'>().notNull(),
    /** JSON: the result or the rejection. */
    result: text('result').notNull(),
  },
  (t) => [
    index('sync_commands_device').on(t.deviceId, t.serverAt),
    check('sync_commands_status', inList('status', ['applied', 'rejected'])),
  ],
);

/** What changed, in order: devices pull everything after their last `seq`. */
export const changeLog = sqliteTable(
  'change_log',
  {
    seq: integer('seq').primaryKey({ autoIncrement: true }),
    entity: text('entity').notNull(),
    entityId: text('entity_id').notNull(),
    at: at('at'),
  },
  (t) => [index('change_log_entity').on(t.entity, t.entityId)],
);
