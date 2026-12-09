import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { csrf } from 'hono/csrf';
import { secureHeaders } from 'hono/secure-headers';
import type { AppEnv } from './env';
import { authController } from './features/auth/auth.controller';
import { catalogController } from './features/catalog/catalog.controller';
import { ordersController } from './features/orders/orders.controller';
import { errorResponse } from './lib/errors';

/**
 * The HTTP surface. `/store/*` is public and reached by the store's own Worker; `/auth/*` (and the
 * sync to come) serve the ERP from the browser, so only its origins may call them with the cookie.
 */
export const app = new Hono<AppEnv>()
  .use(secureHeaders())
  .use('/auth/*', async (c, next) => {
    const origins = c.env.ALLOWED_ORIGINS.split(',')
      .map((origin) => origin.trim())
      .filter(Boolean);
    await cors({ origin: origins, credentials: true })(c, async () => {
      await csrf({ origin: origins })(c, next);
    });
  })
  .route('/auth', authController)
  .route('/store/products', catalogController)
  .route('/store/orders', ordersController)
  .get('/health', (c) => c.json({ ok: true }))
  .notFound((c) => c.json({ code: 'not_found' }, 404))
  .onError(errorResponse);
