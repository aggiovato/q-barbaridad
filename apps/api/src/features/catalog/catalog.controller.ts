import { Hono } from 'hono';
import type { AppEnv } from '../../env';
import { services } from '../../services';
import { CATALOG_CACHE_CONTROL } from './catalog.constants';

/** `/store/products`: the public catalogue, cached a minute at the edge and in browsers. */
export const catalogController = new Hono<AppEnv>().get('/', async (c) => {
  c.header('Cache-Control', CATALOG_CACHE_CONTROL);
  return c.json(await services(c.env).catalog.listStoreProducts());
});
