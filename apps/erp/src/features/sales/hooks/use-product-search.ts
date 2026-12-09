import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../../../db/database';
import { SEARCH_LIMIT } from '../sales.constants';
import { searchProducts } from '../selling';

/** The products a search finds on this device (at most `SEARCH_LIMIT`) and how many matched. */
export function useProductSearch(query: string) {
  return useLiveQuery(
    async () => {
      const found = searchProducts(await db.products.toArray(), query);
      return { products: found.slice(0, SEARCH_LIMIT), total: found.length };
    },
    [query],
    undefined,
  );
}
