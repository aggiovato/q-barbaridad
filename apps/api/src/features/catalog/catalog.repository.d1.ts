import { categories, products } from '@qb/db';
import { and, asc, eq } from 'drizzle-orm';
import type { Database } from '../../lib/db';
import type { CatalogRepository } from './catalog.repository';

export function createD1CatalogRepository(db: Database): CatalogRepository {
  return {
    listOnlineProducts: () =>
      db
        .select({
          id: products.id,
          slug: products.slug,
          name: products.name,
          category: categories.name,
          unit: products.unit,
          priceCents: products.priceCents,
          offerPriceCents: products.offerPriceCents,
          artKey: products.artKey,
          stockOnHandMilli: products.stockOnHandMilli,
          reservedMilli: products.reservedMilli,
        })
        .from(products)
        .leftJoin(categories, eq(categories.id, products.categoryId))
        .where(and(eq(products.lifecycle, 'active'), eq(products.online, true)))
        .orderBy(asc(categories.sort), asc(products.name)),
  };
}
