import { StoreCatalog, StoreProductPage } from '@qb/contracts';
import type { RouterContextProvider } from 'react-router';
import { ApiError, getFromApi } from '../../../lib/api.server';
import { toCatalog, toProduct, type Catalog } from './catalog';

/** The whole catalogue, for lists, menus and searches (cached a minute, see `getFromApi`). */
export async function loadCatalog(context: Readonly<RouterContextProvider>): Promise<Catalog> {
  return toCatalog(StoreCatalog.parse(await getFromApi(context, '/store/catalog')));
}

/** One product's page, on sale or not; undefined when no product has the slug. */
export async function loadProductPage(context: Readonly<RouterContextProvider>, slug: string) {
  try {
    const page = StoreProductPage.parse(
      await getFromApi(context, `/store/products/${encodeURIComponent(slug)}`),
    );
    return { product: toProduct(page.product), onSale: page.onSale };
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return undefined;
    throw error;
  }
}
