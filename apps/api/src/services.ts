import type { Bindings } from './env';
import { createD1AuthRepository } from './features/auth/auth.repository.d1';
import type { AuthService } from './features/auth/auth.service';
import { createAuthService } from './features/auth/auth.service.impl';
import { createD1CatalogRepository } from './features/catalog/catalog.repository.d1';
import type { CatalogService } from './features/catalog/catalog.service';
import { createCatalogService } from './features/catalog/catalog.service.impl';
import { createD1OrdersRepository } from './features/orders/orders.repository.d1';
import type { OrdersService } from './features/orders/orders.service';
import { createOrdersService } from './features/orders/orders.service.impl';
import { createD1PhotosRepository } from './features/photos/photos.repository.d1';
import type { PhotosService } from './features/photos/photos.service';
import { createPhotosService } from './features/photos/photos.service.impl';
import { createR2PhotoStorage } from './features/photos/photos.storage.r2';
import { createD1PullRepository } from './features/sync/pull.repository.d1';
import type { PullService } from './features/sync/pull.service';
import { createPullService } from './features/sync/pull.service.impl';
import { createD1PushRepository } from './features/sync/push.repository.d1';
import type { PushService } from './features/sync/push.service';
import { createPushService } from './features/sync/push.service.impl';
import { systemClock, type Clock } from './lib/clock';
import { database } from './lib/db';
import { createD1RateLimiter } from './lib/rate-limit/rate-limiter.d1';
import type { RateLimiter } from './lib/rate-limit/rate-limiter';

export interface Services {
  auth: AuthService;
  catalog: CatalogService;
  orders: OrdersService;
  push: PushService;
  pull: PullService;
  photos: PhotosService;
  limiter: RateLimiter;
}

/**
 * The composition root: the one place that picks implementations. Each service gets its
 * repositories (D1 here), the clock and its secrets; controllers and the cron ask for services and
 * only see their interfaces. Tests pass their own clock.
 */
export function services(env: Bindings, clock: Clock = systemClock): Services {
  const db = database(env.DB);
  const limiter = createD1RateLimiter(db);
  return {
    auth: createAuthService({
      users: createD1AuthRepository(db),
      limiter,
      pepper: env.PEPPER,
      clock,
    }),
    catalog: createCatalogService({
      catalog: createD1CatalogRepository(db),
      publicUrl: env.PUBLIC_URL,
      clock,
    }),
    orders: createOrdersService({ orders: createD1OrdersRepository(db), limiter, clock }),
    push: createPushService({ pushes: createD1PushRepository(db), clock }),
    pull: createPullService({
      pulls: createD1PullRepository(db),
      publicUrl: env.PUBLIC_URL,
      clock,
    }),
    photos: createPhotosService({
      photos: createD1PhotosRepository(db),
      storage: createR2PhotoStorage(env.IMAGES),
      publicUrl: env.PUBLIC_URL,
      clock,
    }),
    limiter,
  };
}
