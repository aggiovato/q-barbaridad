import { qty, voidSaleStock } from '@qb/domain';
import { db } from '../../../db/database';
import { recordCommand } from '../../sync';

/**
 * Voids a sale with a reason: it stays in the list, marked, its goods go back on the shelf and
 * the void is queued for the server, all in one transaction. A sale is voided once.
 */
export function voidSale(saleId: string, reason: string): Promise<void> {
  return db.transaction('rw', [db.products, db.sales, db.outbox], async () => {
    const sale = await db.sales.get(saleId);
    if (!sale) throw new Error(`No sale ${saleId} on this device`);
    const why = reason.trim();
    const back = voidSaleStock(saleId, sale.lines, why, sale.voided !== null);
    const at = Date.now();
    await recordCommand('sale.void', { saleId, reason: why }, at);
    await db.sales.update(saleId, { voided: { reason: why, at } });
    for (const { productId, delta } of back) {
      const product = await db.products.get(productId);
      if (product) await db.products.update(productId, { onHand: qty(product.onHand + delta) });
    }
  });
}
