import { categories, products } from '@qb/db';
import { and, asc, eq } from 'drizzle-orm';
import type { Database } from '../../lib/db';
import { topSellerIds } from '../../lib/top-sellers';
import type { CatalogRepository } from './catalog.repository';

export function createD1CatalogRepository(db: Database): CatalogRepository {
  const selectProducts = () =>
    db
      .select({
        id: products.id,
        slug: products.slug,
        name: products.name,
        categorySlug: categories.slug,
        categoryName: categories.name,
        unit: products.unit,
        description: products.description,
        priceCents: products.priceCents,
        offerPriceCents: products.offerPriceCents,
        artKey: products.artKey,
        imageKey: products.imageKey,
        stockOnHandMilli: products.stockOnHandMilli,
        reservedMilli: products.reservedMilli,
        lifecycle: products.lifecycle,
        online: products.online,
      })
      .from(products)
      .leftJoin(categories, eq(categories.id, products.categoryId));

  return {
    listOnlineProducts: () =>
      selectProducts()
        .where(and(eq(products.lifecycle, 'active'), eq(products.online, true)))
        .orderBy(asc(categories.sort), asc(products.name)),

    listOnlineCategories: () =>
      db
        .select({ slug: categories.slug, name: categories.name })
        .from(categories)
        .where(eq(categories.online, true))
        .orderBy(asc(categories.sort), asc(categories.name)),

    async productBySlug(slug) {
      const [row] = await selectProducts().where(eq(products.slug, slug)).limit(1);
      return row;
    },

    topSellers: (window) => topSellerIds(db, window),
  };
}
