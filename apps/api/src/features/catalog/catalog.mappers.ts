import { photoSrcSet, photoUrl, type StoreProduct } from '@qb/contracts';
import { available, cents, qty } from '@qb/domain';
import { LOW_STOCK_MILLI } from './catalog.constants';
import type { StoreProductRecord } from './catalog.types';

/** A product as the store sees it: never the stock figure, only what is left when little is. */
export function toStoreProduct(
  row: StoreProductRecord,
  rank: number | null,
  publicUrl: string,
): StoreProduct {
  const imageUrl = row.imageKey === null ? null : photoUrl(publicUrl, row.imageKey, 512);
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
    // Without a photo the store draws the illustrated packshot.
    imageUrl,
    imageSrcSet: imageUrl === null ? null : photoSrcSet(imageUrl),
    artKey: row.artKey,
    available: free > 0,
    left: free <= LOW_STOCK_MILLI ? free : null,
    popular: rank !== null,
    rank,
  };
}
