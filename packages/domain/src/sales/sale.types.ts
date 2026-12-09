import type { Cents } from '../money/money.types';
import type { Lifecycle } from '../product/product.types';
import type { Qty, SaleUnit } from '../quantity/quantity.types';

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
