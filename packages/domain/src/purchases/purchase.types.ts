import type { ProductCost } from '../costing/costing.types';
import type { Cents } from '../money/money.types';
import type { Qty, SaleUnit } from '../quantity/quantity.types';
import type { StockDelta } from '../stock/stock.types';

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
