import {
  businessDay,
  cents,
  openingBalance,
  qty,
  tillBalance,
  type BusinessDay,
  type Cents,
  type CashMovement,
  type StockDelta,
} from '@qb/domain';
import type { SessionUser } from '../auth/auth.types';
import { ChangedEntity } from '../../lib/change-log';
import { uuidv7 } from '../../lib/uuid';
import { Rejection } from './push.rejection';
import { closingFromSummary } from './till-summary';
import type {
  NewCashCount,
  NewCashMovement,
  NewPriceChange,
  NewPurchase,
  NewPurchaseLine,
  NewSale,
  NewSaleLine,
  NewSaleVoid,
  NewStockCount,
  NewSyncCommand,
  OrderState,
  OrderUpdate,
  ProductState,
  PushContext,
  PushState,
  PushWrites,
  SaleState,
  TillDay,
} from './push.types';

/** Who sends the command, and when it happened (never later than now). */
export interface CommandScope {
  user: SessionUser;
  at: number;
}

/**
 * One push in memory: what it read, changed by each command in turn, and what it will write.
 * Commands see the effects of the ones before them (a product created, then sold). Nothing
 * reaches the database until the push is done, and then all of it does, in one batch.
 */
export class PushWork {
  readonly context: PushContext;
  private readonly state: PushState;
  private readonly now: number;
  private readonly touched = new Set<string>();
  private tillChanged = false;
  private readonly writes: Omit<PushWrites, 'products' | 'till' | 'restock'> & {
    restock: Set<string>;
    cashSessions: TillDay[];
    cashMovements: NewCashMovement[];
    cashCounts: NewCashCount[];
  };

  constructor(context: PushContext, state: PushState, now: number, deviceId: string) {
    this.context = context;
    this.state = state;
    this.now = now;
    this.writes = {
      now,
      deviceId,
      commands: [],
      restock: new Set(),
      priceChanges: [],
      stockMovements: [],
      stockCounts: [],
      sales: [],
      saleLines: [],
      saleVoids: [],
      purchases: [],
      purchaseLines: [],
      orders: [],
      cashSessions: [],
      cashMovements: [],
      cashCounts: [],
      changes: [],
    };
  }

  /** A new id for a row the server makes (sale lines, movements). */
  newId(): string {
    return uuidv7(this.now);
  }

  dayOf(at: number): BusinessDay {
    return businessDay(at, this.context.rules.timeZone);
  }

  changed(entity: ChangedEntity, id: string) {
    this.writes.changes.push({ entity, id });
  }

  record(command: NewSyncCommand) {
    this.writes.commands.push(command);
  }

  /** Refuses a fact whose id is already used, here or by an earlier command of this push. */
  claimId(id: string) {
    if (this.context.takenIds.has(id)) throw new Rejection('already_exists', `Id ${id} is taken`);
    this.context.takenIds.add(id);
  }

  /* ---- products ---- */

  hasProduct(id: string) {
    return this.state.products.has(id);
  }

  product(id: string): ProductState {
    const product = this.state.products.get(id);
    if (!product) throw new Rejection('not_found', `No product ${id}`);
    return product;
  }

  /** Adds a product this push creates. */
  addProduct(product: ProductState) {
    this.state.products.set(product.id, product);
    this.touch(product.id);
  }

  /** Marks a product as changed: its final state is written, guarded by the version read. */
  touch(productId: string) {
    this.touched.add(productId);
    this.changed(ChangedEntity.Product, productId);
  }

  priceChange(change: NewPriceChange) {
    this.writes.priceChanges.push(change);
  }

  /** Stock movements as facts; each product's stock is then rebuilt from its facts. */
  moveStock(deltas: readonly StockDelta[], { user, at }: CommandScope) {
    for (const delta of deltas) {
      if (delta.delta === 0) continue;
      const product = this.product(delta.productId);
      product.onHand = qty(product.onHand + delta.delta);
      this.writes.stockMovements.push({
        id: this.newId(),
        productId: delta.productId,
        deltaMilli: delta.delta,
        reason: delta.reason,
        refId: delta.refId ?? null,
        note: delta.note ?? null,
        at,
        byUser: user.id,
        deviceId: user.deviceId,
      });
      this.restock(delta.productId);
    }
  }

  countStock(count: NewStockCount) {
    // Only costing reads this figure in memory; the stored stock is rebuilt from the facts.
    this.product(count.productId).onHand = qty(count.countedMilli);
    this.writes.stockCounts.push(count);
    this.restock(count.productId);
  }

  private restock(productId: string) {
    this.writes.restock.add(productId);
    this.touch(productId);
  }

  /* ---- sales and purchases ---- */

  sale(id: string): SaleState | undefined {
    return this.context.sales.get(id);
  }

  addSale(sale: SaleState, row: NewSale, lines: NewSaleLine[]) {
    this.context.sales.set(sale.id, sale);
    this.writes.sales.push(row);
    this.writes.saleLines.push(...lines);
    this.changed(ChangedEntity.Sale, sale.id);
  }

  voidSale(sale: SaleState, row: NewSaleVoid) {
    sale.voided = true;
    this.writes.saleVoids.push(row);
    this.changed(ChangedEntity.Sale, sale.id);
  }

  addPurchase(row: NewPurchase, lines: NewPurchaseLine[]) {
    this.writes.purchases.push(row);
    this.writes.purchaseLines.push(...lines);
  }

  /* ---- online orders ---- */

  order(id: string): OrderState {
    const order = this.context.orders.get(id);
    if (!order) throw new Rejection('not_found', `No order ${id}`);
    return order;
  }

  updateOrder(update: OrderUpdate) {
    const existing = this.writes.orders.find((order) => order.id === update.id);
    // Two moves of one order in a push: the last status wins and a sale, once made, stays.
    if (existing)
      Object.assign(existing, { status: update.status, saleId: update.saleId ?? existing.saleId });
    else this.writes.orders.push(update);
    this.changed(ChangedEntity.Order, update.id);
  }

  /* ---- the till ---- */

  /** The session of a day, opened if it has none yet. */
  tillDay(day: BusinessDay, at: number): TillDay {
    const existing = this.state.till.find((session) => session.day === day);
    if (existing) return existing;
    const anchor = this.state.till[0];
    if (anchor?.anchor && day <= anchor.day) {
      throw new Error(`Day ${day} was not loaded: the push's needs missed it`);
    }
    const opened: TillDay = {
      day,
      anchor: false,
      storedOpening: undefined,
      opening: cents(0),
      openedAt: at,
      facts: { movements: [], counts: [] },
    };
    this.state.till.push(opened);
    this.state.till.sort((a, b) => a.day - b.day);
    this.writes.cashSessions.push(opened);
    this.tillTouched(day);
    return opened;
  }

  /** A movement of the till on the day it happened. Nothing moves for a zero amount. */
  moveCash(movement: CashMovement, refId: string | null, { user, at }: CommandScope, id?: string) {
    if (movement.amount === 0) return;
    const day = this.tillDay(this.dayOf(at), at);
    day.facts?.movements.push({ amount: movement.amount, at });
    this.writes.cashMovements.push({
      id: id ?? this.newId(),
      businessDay: day.day,
      kind: movement.kind,
      amountCents: movement.amount,
      refId,
      reason: movement.reason ?? null,
      at,
      byUser: user.id,
      deviceId: user.deviceId,
    });
    this.tillTouched(day.day);
  }

  /** What the till should hold at a moment of a day: its facts up to then, after the fold. */
  expectedCash(day: TillDay, at: number): Cents {
    this.foldTill();
    const facts = day.facts ?? { movements: [], counts: [] };
    return tillBalance(
      day.opening,
      facts.movements.filter((movement) => movement.at <= at),
      facts.counts.filter((count) => count.at < at),
    );
  }

  countCash(day: TillDay, row: NewCashCount) {
    day.facts?.counts.push({ counted: cents(row.countedCents), at: row.at });
    this.writes.cashCounts.push(row);
    this.tillTouched(day.day);
  }

  private tillTouched(day: BusinessDay) {
    this.tillChanged = true;
    this.changed(ChangedEntity.CashDay, String(day));
  }

  /**
   * Each session opens with what the one before it closed with, from the anchor on. A fact that
   * arrives late for an earlier day moves every opening after it.
   */
  private foldTill() {
    let previous: Cents | undefined;
    for (const day of this.state.till) {
      day.opening = day.anchor
        ? (day.storedOpening ?? cents(0))
        : openingBalance(previous, this.context.rules.initialCash);
      previous = closingOf(day);
    }
  }

  /* ---- the end ---- */

  /** What the push writes, once every command is applied. */
  finish(): PushWrites {
    const { cashSessions, cashMovements, cashCounts, restock, ...rest } = this.writes;
    let till: PushWrites['till'];
    if (this.tillChanged) {
      this.foldTill();
      const openings = this.state.till.filter(
        (day) =>
          !day.anchor && day.storedOpening !== undefined && day.opening !== day.storedOpening,
      );
      for (const day of openings) this.changed(ChangedEntity.CashDay, String(day.day));
      till = {
        version: this.context.tillVersion,
        sessions: cashSessions.map((day) => ({
          businessDay: day.day,
          openingBalanceCents: day.opening,
          openedAt: day.openedAt,
        })),
        openings: openings.map((day) => ({ day: day.day, opening: day.opening })),
        movements: cashMovements,
        counts: cashCounts,
      };
    }
    return {
      ...rest,
      products: [...this.touched].map((id) => this.product(id)),
      restock: [...restock],
      till,
      changes: uniqueChanges(rest.changes),
    };
  }
}

/** What a session closes with: from its facts when loaded, else from its summary. */
function closingOf(day: TillDay): Cents {
  if (day.facts) return tillBalance(day.opening, day.facts.movements, day.facts.counts);
  return day.summary
    ? cents(closingFromSummary({ ...day.summary, opening: day.opening }))
    : day.opening;
}

const uniqueChanges = (changes: PushWrites['changes']) => {
  const seen = new Set<string>();
  return changes.filter((change) => {
    const key = `${change.entity}:${change.id}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
};
