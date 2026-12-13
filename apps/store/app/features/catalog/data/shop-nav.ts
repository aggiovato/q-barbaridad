import { useRouteLoaderData } from 'react-router';
import { countByCategory, offers, popular, type Catalog, type Category } from './catalog';

/**
 * Where the shop's highlight leads (the banner's first button, the header's and footer's link):
 * the offers while there are any, else the best sellers, else nowhere. Never an empty list.
 */
export type ShopLead = 'offers' | 'best-sellers' | 'none';

export const shopLead = (catalog: Catalog): ShopLead =>
  offers(catalog).length ? 'offers' : popular(catalog).length ? 'best-sellers' : 'none';

/** The highlight's link in the menus, by where it leads. */
export const LEAD_LINK = {
  offers: { to: '/catalogo?ofertas=1', label: 'Ofertas' },
  'best-sellers': { to: '/catalogo?orden=vendidos', label: 'Más vendidos' },
} as const satisfies Record<Exclude<ShopLead, 'none'>, { to: string; label: string }>;

/** What the menus show on every page: the categories with their counts, the total, the lead. */
export interface ShopNav {
  categories: Array<Category & { count: number }>;
  total: number;
  lead: ShopLead;
}

export const EMPTY_NAV: ShopNav = { categories: [], total: 0, lead: 'none' };

export const shopNav = (catalog: Catalog): ShopNav => ({
  categories: catalog.categories.map((category) => ({
    ...category,
    count: countByCategory(catalog, category.slug),
  })),
  total: catalog.products.length,
  lead: shopLead(catalog),
});

/**
 * The menus' categories, from the root loader (every page has them). Empty on an error page
 * drawn without it.
 */
export function useShopNav(): ShopNav {
  const data = useRouteLoaderData('root') as { nav?: ShopNav } | undefined;
  return data?.nav ?? EMPTY_NAV;
}
