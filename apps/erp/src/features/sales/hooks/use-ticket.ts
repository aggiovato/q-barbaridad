import { useLiveQuery } from 'dexie-react-hooks';
import { cents, lineAmount, qty, QTY_SCALE, type Cents, type Qty } from '@qb/domain';
import { db, readMeta } from '../../../db/database';
import type { ProductRow } from '../../../db/db.types';
import { sellingPrice } from '../../../lib/product';
import { availableOf } from '../../../lib/stock';
import { isLoose } from '../selling';

export interface TicketItem {
  product: ProductRow;
  qty: Qty;
  unitPrice: Cents;
  amount: Cents;
  /** Takes more than is available: allowed, and said. */
  short: boolean;
  /** Retired on another device since it was added: it must come off before charging. */
  retired: boolean;
}

export interface Ticket {
  items: TicketItem[];
  /** Articles, as the customer counts them: each pack unit, and each loose line once. */
  count: number;
  total: Cents;
}

/**
 * The sale being rung up, priced from the products as they are now: a price changed on another
 * device shows here before charging, never after. Undefined while reading.
 */
export function useTicket(): Ticket | undefined {
  return useLiveQuery(async () => {
    const lines = (await readMeta('ticket')) ?? [];
    const products = await db.products.bulkGet(lines.map((line) => line.productId));
    const items: TicketItem[] = [];
    lines.forEach((line, index) => {
      const product = products[index];
      if (!product) return;
      const amount = qty(line.qty);
      const unitPrice = sellingPrice(product);
      items.push({
        product,
        qty: amount,
        unitPrice,
        amount: lineAmount(unitPrice, amount),
        short: amount > availableOf(product),
        retired: product.lifecycle === 'retired',
      });
    });
    // One line per product (the ticket merges them), so the total is the sum of the lines, as
    // `buildSale` will make it when charging.
    const total = cents(
      items.filter((item) => !item.retired).reduce((sum, item) => sum + item.amount, 0),
    );
    const count = items.reduce(
      (sum, item) => sum + (isLoose(item.product) ? 1 : item.qty / QTY_SCALE),
      0,
    );
    return { items, count, total };
  });
}
