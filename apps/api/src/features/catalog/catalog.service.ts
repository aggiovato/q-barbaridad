import type { StoreCatalog, StoreProductPage } from '@qb/contracts';
import type { Clock } from '../../lib/clock';
import type { CatalogRepository } from './catalog.repository';

/**
 * The public catalogue: what the store shows and at what price. While an offer runs the offer is
 * the price and the list price goes beside it. Whether a product can be ordered is said, and how
 * much is left only when little is; never the stock figure itself.
 */
export interface CatalogService {
  /** The categories and every product on sale, the best sellers marked. */
  storeCatalog(): Promise<StoreCatalog>;
  /** One product's page, on sale or not; none for an unknown slug. */
  storeProduct(slug: string): Promise<StoreProductPage | undefined>;
}

export interface CatalogServiceDependencies {
  catalog: CatalogRepository;
  /** The API's public origin, the base of each photo's address. */
  publicUrl: string;
  clock: Clock;
}
