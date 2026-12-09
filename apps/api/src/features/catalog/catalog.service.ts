import type { StoreProduct } from '@qb/contracts';
import type { CatalogRepository } from './catalog.repository';

/**
 * The public catalogue: what the store shows and at what price. While an offer runs the offer is
 * the price and the list price goes beside it. Whether a product can be ordered is said, never
 * how many are left.
 */
export interface CatalogService {
  listStoreProducts(): Promise<StoreProduct[]>;
}

export interface CatalogServiceDependencies {
  catalog: CatalogRepository;
}
