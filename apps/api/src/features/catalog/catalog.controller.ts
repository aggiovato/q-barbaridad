import { Hono } from 'hono';
import type { AppEnv } from '../../env';
import { AppError } from '../../lib/errors';
import { services } from '../../services';
import { CATALOG_CACHE_CONTROL } from './catalog.constants';

/**
 * The public catalogue, cached a minute at the edge and in browsers: `/store/catalog` for the
 * lists, `/store/products/:slug` for one product's page (on sale or not).
 */
export const catalogController = new Hono<AppEnv>()
  .get('/catalog', async (c) => {
    c.header('Cache-Control', CATALOG_CACHE_CONTROL);
    return c.json(await services(c.env).catalog.storeCatalog());
  })
  .get('/products/:slug', async (c) => {
    const page = await services(c.env).catalog.storeProduct(c.req.param('slug'));
    if (!page) throw new AppError('product_not_found');
    c.header('Cache-Control', CATALOG_CACHE_CONTROL);
    return c.json(page);
  });
