import { useSyncExternalStore } from 'react';
import { addCents, cents, multiplyCents, type Cents } from '@qb/domain';
import type { ArtKey } from '@qb/ui/components';
import { storedList } from '../../lib/stored-list';
import type { Product } from '../catalog';

/**
 * The customer's open order (cart), kept on this device, and the reservations made from it.
 * Each line keeps a snapshot of what the customer saw (name, price), as sales do in the ERP.
 * Reserving is local until the API exists: the number it issues is a demo.
 *
 * One store for the whole app with no provider: the cart and the reservations live in
 * localStorage behind external stores (`lib/stored-list`), the last notice in memory. Components
 * read only the slice they show (`useLineQuantity`, `useOrderSummary`…), so a change to one line
 * re-renders that product's controls and the totals, not every card on the page. The server
 * renders an empty cart and the client reads the saved one on hydration; no effect can write an
 * empty cart over a saved one.
 */
export interface OrderLine {
  slug: string;
  name: string;
  unit: string;
  art: ArtKey;
  price: Cents;
  stock: number;
  quantity: number;
}

export interface Reservation {
  number: string;
  createdAt: string;
  customer: { name: string; phone: string; note: string };
  lines: OrderLine[];
  total: Cents;
}

/** The last thing the order did, for the toast: an add to confirm or a removal to undo. */
export type OrderNotice =
  | { kind: 'added'; id: number; slug: string; name: string }
  | { kind: 'removed'; id: number; line: OrderLine; index: number };

export interface OrderSummary {
  items: number;
  total: Cents;
}

/** Until the API exists the shop receives no online orders: numbers are local demos. */
export const ORDERS_ARE_DEMO = true;

/* ---- stored shapes ---- */

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;

const isCount = (value: unknown) => Number.isInteger(value) && (value as number) >= 0;

function isOrderLine(value: unknown): value is OrderLine {
  return (
    isRecord(value) &&
    typeof value.slug === 'string' &&
    typeof value.name === 'string' &&
    typeof value.unit === 'string' &&
    typeof value.art === 'string' &&
    isCount(value.price) &&
    isCount(value.stock) &&
    isCount(value.quantity) &&
    (value.quantity as number) > 0
  );
}

function isReservation(value: unknown): value is Reservation {
  return (
    isRecord(value) &&
    typeof value.number === 'string' &&
    typeof value.createdAt === 'string' &&
    isRecord(value.customer) &&
    typeof value.customer.name === 'string' &&
    typeof value.customer.phone === 'string' &&
    Array.isArray(value.lines) &&
    value.lines.every(isOrderLine) &&
    isCount(value.total)
  );
}

const cart = storedList('qb-cart', isOrderLine);
const reservations = storedList('qb-orders', isReservation);

/* ---- the notice (this tab only; set only by actions, so never on the server) ---- */

let notice: OrderNotice | null = null;
let noticeId = 0;
const noticeListeners = new Set<() => void>();

function setNotice(next: OrderNotice | null) {
  notice = next;
  noticeListeners.forEach((listener) => listener());
}

function subscribeNotice(listener: () => void) {
  noticeListeners.add(listener);
  return () => {
    noticeListeners.delete(listener);
  };
}

/* ---- derived values ---- */

const summaries = new WeakMap<OrderLine[], OrderSummary>();

/** Items and total of `lines`, computed once per snapshot (a stable value for the hooks). */
function summarize(lines: OrderLine[]): OrderSummary {
  let summary = summaries.get(lines);
  if (!summary) {
    summary = {
      items: lines.reduce((sum, line) => sum + line.quantity, 0),
      total: lines.reduce(
        (sum, line) => addCents(sum, multiplyCents(line.price, line.quantity)),
        cents(0),
      ),
    };
    summaries.set(lines, summary);
  }
  return summary;
}

const NO_LINES: OrderLine[] = [];
const NO_SUMMARY: OrderSummary = { items: 0, total: cents(0) };

/* ---- hooks: each reads one slice ---- */

export const useOrderLines = () => useSyncExternalStore(cart.subscribe, cart.read, () => NO_LINES);

export const useOrderSummary = () =>
  useSyncExternalStore(
    cart.subscribe,
    () => summarize(cart.read()),
    () => NO_SUMMARY,
  );

/** How many of a product are in the order; re-renders only when that number changes. */
export const useLineQuantity = (slug: string) =>
  useSyncExternalStore(
    cart.subscribe,
    () => cart.read().find((line) => line.slug === slug)?.quantity ?? 0,
    () => 0,
  );

export const useOrderNotice = () =>
  useSyncExternalStore(
    subscribeNotice,
    () => notice,
    () => null,
  );

/** Reservations made on this device, newest first; null until read in the browser. */
export const useReservations = () =>
  useSyncExternalStore(reservations.subscribe, reservations.read, () => null);

/* ---- actions ---- */

/** Sets a product's quantity from the catalog, taking a fresh snapshot of it; 0 removes it. */
export function setQuantity(product: Product, quantity: number) {
  if (quantity <= 0) return removeLine(product.slug);
  const current = cart.read();
  const line: OrderLine = {
    slug: product.slug,
    name: product.name,
    unit: product.unit,
    art: product.art,
    price: product.price,
    stock: product.stock,
    quantity: Math.min(quantity, product.stock),
  };
  if (current.some((other) => other.slug === product.slug)) {
    cart.write(current.map((other) => (other.slug === product.slug ? line : other)));
    return;
  }
  cart.write([...current, line]);
  setNotice({ kind: 'added', id: ++noticeId, slug: product.slug, name: product.name });
}

/**
 * Changes a line already in the order, by its snapshot alone: it works even when the product has
 * left the catalog, so such a line can always be lowered or removed. 0 removes it.
 */
export function changeLine(slug: string, quantity: number) {
  if (quantity <= 0) return removeLine(slug);
  cart.write(
    cart
      .read()
      .map((line) =>
        line.slug === slug ? { ...line, quantity: Math.min(quantity, line.stock) } : line,
      ),
  );
}

export function removeLine(slug: string) {
  const current = cart.read();
  const index = current.findIndex((line) => line.slug === slug);
  const line = current[index];
  if (!line) return;
  cart.write(current.filter((other) => other.slug !== slug));
  setNotice({ kind: 'removed', id: ++noticeId, line, index });
}

/** Puts the last removed line back where it was. */
export function undoRemove() {
  if (notice?.kind === 'removed') {
    const { line, index } = notice;
    const current = cart.read().filter((other) => other.slug !== line.slug);
    current.splice(Math.min(index, current.length), 0, line);
    cart.write(current);
  }
  setNotice(null);
}

export const dismissNotice = () => setNotice(null);

/**
 * Records the open order as a reservation on this device and returns it. The cart is left as it
 * is: the caller clears it (`clearOrder`) once the page has moved on, so the reserve page never
 * flashes its empty state on the way out.
 */
export function placeOrder(customer: Reservation['customer']): Reservation {
  const lines = cart.read();
  const reservation: Reservation = {
    number: newNumber(),
    createdAt: new Date().toISOString(),
    customer,
    lines,
    total: summarize(lines).total,
  };
  reservations.write([reservation, ...reservations.read()].slice(0, 20));
  return reservation;
}

export function clearOrder() {
  cart.write([]);
  setNotice(null);
}

/** A 4-digit number no reservation on this device has yet (the API will own this later). */
function newNumber(): string {
  const taken = new Set(reservations.read().map((reservation) => reservation.number));
  let number: string;
  do number = String(Math.floor(Math.random() * 9000) + 1000);
  while (taken.has(number));
  return number;
}
