import { isSellableQty, qty, type Qty } from '@qb/domain';
import { db, readMeta, writeMeta } from '../../../db/database';
import type { ProductRow, TicketLine } from '../../../db/db.types';
import { notify } from '../../../lib/notice';

/**
 * Changes the ticket in one transaction, so two quick taps never lose one another. Resolves with
 * the lines as they were, for an undo.
 */
function update(change: (lines: TicketLine[]) => TicketLine[]) {
  return db.transaction('rw', db.meta, async () => {
    const before = (await readMeta('ticket')) ?? [];
    await writeMeta('ticket', change(before));
    return before;
  });
}

/**
 * Adds to the sale: a product already on it grows by that much, a new one goes to the end. A
 * quantity the unit cannot sell (half a pack) is refused here, before it reaches a line.
 */
export async function addToTicket(product: ProductRow, amount: Qty) {
  if (!isSellableQty(amount, product.unit)) throw new RangeError(`Not sellable: ${amount}`);
  await update((lines) =>
    lines.some((line) => line.productId === product.id)
      ? lines.map((line) =>
          line.productId === product.id ? { ...line, qty: line.qty + amount } : line,
        )
      : [...lines, { productId: product.id, qty: amount }],
  );
}

/** Sets a line's quantity; nothing (or less) takes the line off. */
export const setTicketQty = (productId: string, amount: Qty) =>
  update((lines) =>
    amount <= 0
      ? lines.filter((line) => line.productId !== productId)
      : lines.map((line) => (line.productId === productId ? { ...line, qty: amount } : line)),
  );

export const removeFromTicket = (productId: string) => setTicketQty(productId, qty(0));

export const clearTicket = () => update(() => []);

/**
 * Undoes a removal or an emptying: the lines come back where they were, keeping what changed or
 * was added since (a line still there keeps its current quantity).
 */
export const restoreTicket = (before: readonly TicketLine[]) =>
  update((now) => {
    const current = new Map(now.map((line) => [line.productId, line]));
    const kept = new Set(before.map((line) => line.productId));
    return [
      ...before.map((line) => current.get(line.productId) ?? line),
      ...now.filter((line) => !kept.has(line.productId)),
    ];
  });

/** A notice about the sale; «Deshacer» brings back the lines as they were before the change. */
export const notifyTicket = (message: string, before: readonly TicketLine[]) =>
  notify(message, () => restoreTicket(before));
