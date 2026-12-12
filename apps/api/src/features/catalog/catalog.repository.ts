import type { RankingWindow } from '../../lib/top-sellers';
import type { StoreCategoryRecord, StoreProductRecord } from './catalog.types';

/** Products and categories as the store may see them. */
export interface CatalogRepository {
  /** Active products offered online, by category order then name. */
  listOnlineProducts(): Promise<StoreProductRecord[]>;
  /** Categories offered online, in the shop's order. */
  listOnlineCategories(): Promise<StoreCategoryRecord[]>;
  /** Any product by its slug, on sale or not; none for an unknown slug. */
  productBySlug(slug: string): Promise<StoreProductRecord | undefined>;
  /** The best sellers' ids over a window. */
  topSellers(window: RankingWindow): Promise<string[]>;
}
