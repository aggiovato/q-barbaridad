import { useRouteLoaderData } from 'react-router';
import { countByCategory, type Catalog, type Category } from './catalog';

/** What the menus show on every page: the categories with their counts, and the total. */
export interface ShopNav {
  categories: Array<Category & { count: number }>;
  total: number;
}

export const EMPTY_NAV: ShopNav = { categories: [], total: 0 };

export const shopNav = (catalog: Catalog): ShopNav => ({
  categories: catalog.categories.map((category) => ({
    ...category,
    count: countByCategory(catalog, category.slug),
  })),
  total: catalog.products.length,
});

/**
 * The menus' categories, from the root loader (every page has them). Empty on an error page
 * drawn without it.
 */
export function useShopNav(): ShopNav {
  const data = useRouteLoaderData('root') as { nav?: ShopNav } | undefined;
  return data?.nav ?? EMPTY_NAV;
}
