import { receiveAtCost } from '../costing/costing';
import { DomainError } from '../errors';
import { cents } from '../money/money';
import { assertSellableQty, lineAmount } from '../quantity/quantity';
import type { StockDelta } from '../stock/stock.types';
import type { PurchaseDraft, PurchaseItem, PurchaseLine } from './purchase.types';

/** Builds a purchase: its lines and total, the stock it brings in and the new product costs. */
export function buildPurchase(purchaseId: string, items: readonly PurchaseItem[]): PurchaseDraft {
  if (items.length === 0) throw new DomainError('no_lines', 'A purchase needs at least one line');
  const lines: PurchaseLine[] = [];
  const stock: StockDelta[] = [];
  const costs: PurchaseDraft['costs'] = [];
  for (const { product, qty, unitCost } of items) {
    assertSellableQty(qty, product.unit);
    if (unitCost < 0) throw new DomainError('invalid_amount', `Negative cost for ${product.name}`);
    lines.push({
      productId: product.id,
      name: product.name,
      qty,
      unitCost,
      amount: lineAmount(unitCost, qty),
    });
    stock.push({ productId: product.id, delta: qty, reason: 'purchase', refId: purchaseId });
    costs.push({
      productId: product.id,
      before: product.cost,
      after: receiveAtCost(product.cost, product.onHand, qty, unitCost),
    });
  }
  return { lines, total: cents(lines.reduce((sum, line) => sum + line.amount, 0)), stock, costs };
}
