import type { OnlineProductRecord } from './catalog.types';

/** Products as the store may see them. */
export interface CatalogRepository {
  /** Active products offered online, by category order then name. */
  listOnlineProducts(): Promise<OnlineProductRecord[]>;
}
