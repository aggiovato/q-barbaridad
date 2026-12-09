import type { StoreProduct } from '@qb/contracts';
import { cents, isSoldOut, qty } from '@qb/domain';
import type { CatalogService, CatalogServiceDependencies } from './catalog.service';
import type { OnlineProductRecord } from './catalog.types';

const toStoreProduct = (row: OnlineProductRecord): StoreProduct => ({
  id: row.id,
  slug: row.slug,
  name: row.name,
  category: row.category,
  unit: row.unit,
  price: cents(row.offerPriceCents ?? row.priceCents),
  listPrice: row.offerPriceCents === null ? null : cents(row.priceCents),
  // Photos arrive with R2; until then the store draws the illustrated packshot.
  imageUrl: null,
  artKey: row.artKey,
  available: !isSoldOut(qty(row.stockOnHandMilli), qty(row.reservedMilli)),
});

export function createCatalogService({ catalog }: CatalogServiceDependencies): CatalogService {
  return {
    async listStoreProducts() {
      return (await catalog.listOnlineProducts()).map(toStoreProduct);
    },
  };
}
