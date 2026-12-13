import { Hono, type MiddlewareHandler } from 'hono';
import { cors } from 'hono/cors';
import { csrf } from 'hono/csrf';
import { secureHeaders } from 'hono/secure-headers';
import type { AppEnv } from './env';
import { authController } from './features/auth/auth.controller';
import { catalogController } from './features/catalog/catalog.controller';
import { ordersController } from './features/orders/orders.controller';
import { imagesController, photosController } from './features/photos/photos.controller';
import { syncController } from './features/sync/sync.controller';
import { errorResponse } from './lib/errors';

/**
 * Only the ERP's origins may call it from a browser with the session cookie. The CORS middleware's
 * answer is returned: for a preflight it is the whole response (204), never reaching a route.
 */
const erpOnly: MiddlewareHandler<AppEnv> = (c, next) => {
  const origins = c.env.ALLOWED_ORIGINS.split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);
  return cors({ origin: origins, credentials: true })(c, async () => {
    await csrf({ origin: origins })(c, next);
  });
};

const headers = secureHeaders();
/** Photos are shown by the store and the ERP, other origins: they may embed them. */
const imageHeaders = secureHeaders({ crossOriginResourcePolicy: 'cross-origin' });

/**
 * The HTTP surface. `/store/*` is public and reached by the store's own Worker; `/auth/*`,
 * `/sync/*` and `/photos/*` serve the ERP from the browser; `/images/*` serves photos to anyone.
 */
export const app = new Hono<AppEnv>()
  .use((c, next) => (c.req.path.startsWith('/images/') ? imageHeaders : headers)(c, next))
  .use('/auth/*', erpOnly)
  .use('/sync/*', erpOnly)
  .use('/photos/*', erpOnly)
  .route('/auth', authController)
  .route('/sync', syncController)
  .route('/photos', photosController)
  .route('/images', imagesController)
  .route('/store', catalogController)
  .route('/store/orders', ordersController)
  .get('/health', (c) => c.json({ ok: true }))
  .notFound((c) => c.json({ code: 'not_found' }, 404))
  .onError(errorResponse);
