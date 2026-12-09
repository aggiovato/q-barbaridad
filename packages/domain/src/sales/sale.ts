import { DomainError } from '../errors';
import type { Cents } from '../money/money';
import { cents } from '../money/money';
import type { Lifecycle } from '../product/product';
import { available } from '../product/product';
import type { Qty, SaleUnit } from '../quantity/quantity';
import { assertSellableQty, lineAmount, qty } from '../quantity/quantity';
import type { StockDelta } from '../stock/stock';

/** What a sale needs to know about a product at the moment it is sold. */
export interface SaleableProduct {
  id: string;
  name: string;
  unit: SaleUnit;
  price: Cents;
  /** The weighted average cost: the sale records it, so profit reports are true. */
  averageCost: Cents;
  lifecycle: Lifecycle;
  onHand: Qty;
  reserved: Qty;
}

export interface SaleItem {
  product: SaleableProduct;
  qty: Qty;
}

/** A sale line keeps what was true when it was sold: later price changes never touch it. */
export interface SaleLine {
  productId: string;
  name: string;
  unit: SaleUnit;
  qty: Qty;
  unitPrice: Cents;
  unitCost: Cents;
  amount: Cents;
  cost: Cents;
}

export interface SaleDraft {
  lines: SaleLine[];
  total: Cents;
  cost: Cents;
  /** Products this sale takes below what is available: allowed, shown to the seller. */
  shortOf: { productId: string; name: string; available: Qty }[];
}

/**
 * Builds a sale from the counter's basket. Refuses an empty basket, unsellable quantities and
 * retired products. Selling more than the stock shows is allowed (the goods are in the customer's
 * hand; the stock figure is what is wrong) and reported in `shortOf`. Paused products may still
 * be sold at the counter: pausing hides them from the quick-sale list and the online store.
 * The same product twice becomes one line.
 */
export function buildSale(items: readonly SaleItem[]): SaleDraft {
  if (items.length === 0) throw new DomainError('no_lines', 'A sale needs at least one line');
  const merged = new Map<string, SaleItem>();
  for (const item of items) {
    const seen = merged.get(item.product.id);
    merged.set(item.product.id, seen ? { ...seen, qty: qty(seen.qty + item.qty) } : item);
  }
  const lines: SaleLine[] = [];
  const shortOf: SaleDraft['shortOf'] = [];
  for (const { product, qty: amount } of merged.values()) {
    assertSellableQty(amount, product.unit);
    if (product.lifecycle === 'retired') {
      throw new DomainError('product_retired', `Retired products are not sold: ${product.name}`);
    }
    const left = available(product.onHand, product.reserved);
    if (amount > left) shortOf.push({ productId: product.id, name: product.name, available: left });
    lines.push({
      productId: product.id,
      name: product.name,
      unit: product.unit,
      qty: amount,
      unitPrice: product.price,
      unitCost: product.averageCost,
      amount: lineAmount(product.price, amount),
      cost: lineAmount(product.averageCost, amount),
    });
  }
  return {
    lines,
    total: cents(lines.reduce((sum, line) => sum + line.amount, 0)),
    cost: cents(lines.reduce((sum, line) => sum + line.cost, 0)),
    shortOf,
  };
}

export const saleProfit = (sale: Pick<SaleDraft, 'total' | 'cost'>): Cents =>
  cents(sale.total - sale.cost);

/** The stock a sale takes out: one negative movement per line. */
export const saleStock = (saleId: string, lines: readonly SaleLine[]): StockDelta[] =>
  lines.map((line) => ({
    productId: line.productId,
    delta: qty(-line.qty),
    reason: 'sale',
    refId: saleId,
  }));

/**
 * Voiding a sale puts its goods back and its money out of the till; the sale itself stays, marked
 * void. A sale is voided once, and always with a reason.
 */
export function voidSaleStock(
  saleId: string,
  lines: readonly SaleLine[],
  reason: string,
  alreadyVoided: boolean,
): StockDelta[] {
  if (alreadyVoided) throw new DomainError('already_voided', `Sale ${saleId} is already void`);
  if (!reason.trim()) throw new DomainError('reason_required', 'A void needs a reason');
  return lines.map((line) => ({
    productId: line.productId,
    delta: line.qty,
    reason: 'sale_void',
    refId: saleId,
  }));
}
