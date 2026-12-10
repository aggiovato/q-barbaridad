import { uuidv7 } from '@qb/contracts';
import { businessDay, buildSale, qty, type Cents } from '@qb/domain';
import { db, readMeta, writeMeta } from '../../../db/database';
import { recordCommand } from '../../sync';
import { saleable } from '../selling';

/**
 * Rings up the ticket: the sale is recorded on this device and queued for the server in one
 * transaction (the sale, its stock and the outbox land together or not at all), and the ticket
 * empties. Works offline. The rules are the domain's: an empty ticket, an unsellable quantity or
 * a retired product throws `DomainError` and nothing is written.
 */
export function registerSale(byUser: string): Promise<{ saleId: string; total: Cents }> {
  return db.transaction('rw', [db.products, db.sales, db.outbox, db.meta], async () => {
    const lines = (await readMeta('ticket')) ?? [];
    const products = await db.products.bulkGet(lines.map((line) => line.productId));
    const draft = buildSale(
      lines.map((line, index) => {
        const product = products[index];
        if (!product) throw new Error(`No product ${line.productId} on this device`);
        return { product: saleable(product), qty: qty(line.qty) };
      }),
    );
    const settings = await readMeta('settings');
    const at = Date.now();
    const saleId = uuidv7(at);
    await recordCommand(
      'sale.register',
      {
        saleId,
        lines: draft.lines.map(({ productId, qty: amount, unitPrice }) => ({
          productId,
          qty: amount,
          unitPrice,
        })),
      },
      at,
    );
    await db.sales.add({
      id: saleId,
      soldAt: at,
      day: businessDay(at, settings?.timeZone),
      total: draft.total,
      byUser,
      voided: null,
      lines: draft.lines.map(({ productId, name, qty: amount, unitPrice, amount: lineTotal }) => ({
        productId,
        name,
        qty: amount,
        unitPrice,
        amount: lineTotal,
      })),
    });
    // The screen shows the stock this sale leaves; the next pull brings the server's figure.
    for (const line of draft.lines) {
      const product = products.find((each) => each?.id === line.productId);
      if (product) await db.products.update(product.id, { onHand: qty(product.onHand - line.qty) });
    }
    await writeMeta('ticket', []);
    return { saleId, total: draft.total };
  });
}
