import type { Lifecycle, SaleUnit } from '@qb/domain';

/** A product with the figures its store page is worked out from. */
export interface StoreProductRecord {
  id: string;
  slug: string;
  name: string;
  categorySlug: string | null;
  categoryName: string | null;
  unit: SaleUnit;
  description: string | null;
  priceCents: number;
  offerPriceCents: number | null;
  artKey: string | null;
  /** The photo's key in storage; none while the product shows its illustration. */
  imageKey: string | null;
  stockOnHandMilli: number;
  reservedMilli: number;
  lifecycle: Lifecycle;
  online: boolean;
}

/** A category the store lists, in the shop's order. */
export interface StoreCategoryRecord {
  slug: string;
  name: string;
}
