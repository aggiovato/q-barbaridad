import { rankingWindow } from '../../lib/top-sellers';
import { toStoreProduct } from './catalog.mappers';
import type { CatalogService, CatalogServiceDependencies } from './catalog.service';

export function createCatalogService({
  catalog,
  publicUrl,
  clock,
}: CatalogServiceDependencies): CatalogService {
  return {
    async storeCatalog() {
      const [categories, rows, top] = await Promise.all([
        catalog.listOnlineCategories(),
        catalog.listOnlineProducts(),
        catalog.topSellers(rankingWindow(clock())),
      ]);
      const popular = new Set(top);
      return {
        categories,
        products: rows.map((row) => toStoreProduct(row, popular.has(row.id), publicUrl)),
      };
    },

    async storeProduct(slug) {
      const row = await catalog.productBySlug(slug);
      if (!row) return undefined;
      return {
        // One product's page needs no ranking: «popular» only orders the lists.
        product: toStoreProduct(row, false, publicUrl),
        onSale: row.lifecycle === 'active' && row.online,
      };
    },
  };
}
