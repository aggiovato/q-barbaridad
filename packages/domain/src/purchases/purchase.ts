import type { ProductCost } from '../costing/costing';
import { receiveAtCost } from '../costing/costing';
import { DomainError } from '../errors';
import type { Cents } from '../money/money';
import { cents } from '../money/money';
import type { Qty, SaleUnit } from '../quantity/quantity';
import { assertSellableQty, lineAmount } from '../quantity/quantity';
import type { StockDelta } from '../stock/stock';

export interface PurchaseItem {
  product: { id: string; name: string; unit: SaleUnit; cost: ProductCost; onHand: Qty };
  /** In the product's sale unit (loose goods bought by the sack are entered in pounds). */
  qty: Qty;
  unitCost: Cents;
}

export interface PurchaseLine {
  productId: string;
  name: string;
  qty: Qty;
  unitCost: Cents;
  amount: Cents;
}

export interface PurchaseDraft {
  lines: PurchaseLine[];
  total: Cents;
  stock: StockDelta[];
  /** Each product's cost after the purchase. The sale price is never changed by a purchase. */
  costs: { productId: string; before: ProductCost; after: ProductCost }[];
}

/** Where a purchase was paid from: the till (a cash movement) or the owner's pocket. */
export const PURCHASE_PAYMENTS = ['till', 'outside'] as const;
export type PurchasePayment = (typeof PURCHASE_PAYMENTS)[number];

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
