import { isSellableQty, qty, type Qty } from '@qb/domain';
import { db, readMeta, writeMeta } from '../../../db/database';
import type { ProductRow, TicketLine } from '../../../db/db.types';

/** Changes the ticket in one transaction, so two quick taps never lose one another. */
function update(change: (lines: TicketLine[]) => TicketLine[]) {
  return db.transaction('rw', db.meta, async () => {
    await writeMeta('ticket', change((await readMeta('ticket')) ?? []));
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

export const clearTicket = () => writeMeta('ticket', []);
