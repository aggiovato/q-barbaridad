import { app } from './app';
import type { Bindings } from './env';
import { services } from './services';

/** The Worker: HTTP requests go to the app; every five minutes the cron does the housekeeping. */
export default {
  fetch: app.fetch,
  scheduled(_controller, env, ctx) {
    const { orders, limiter } = services(env);
    ctx.waitUntil(Promise.all([orders.expireDueOrders(), limiter.prune(Date.now())]));
  },
} satisfies ExportedHandler<Bindings>;
