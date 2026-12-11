import type { StoreProduct } from '@qb/contracts';
import { available, cents, qty } from '@qb/domain';
import { LOW_STOCK_MILLI } from './catalog.constants';
import type { StoreProductRecord } from './catalog.types';

/** A product as the store sees it: never the stock figure, only what is left when little is. */
export function toStoreProduct(row: StoreProductRecord, popular: boolean): StoreProduct {
  const free = qty(Math.max(0, available(qty(row.stockOnHandMilli), qty(row.reservedMilli))));
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    category:
      row.categorySlug === null || row.categoryName === null
        ? null
        : { slug: row.categorySlug, name: row.categoryName },
    unit: row.unit,
    description: row.description,
    price: cents(row.offerPriceCents ?? row.priceCents),
    listPrice: row.offerPriceCents === null ? null : cents(row.priceCents),
    // Photos arrive with R2; until then the store draws the illustrated packshot.
    imageUrl: null,
    artKey: row.artKey,
    available: free > 0,
    left: free <= LOW_STOCK_MILLI ? free : null,
    popular,
  };
}
