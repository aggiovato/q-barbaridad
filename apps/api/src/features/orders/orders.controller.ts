import { OrderLookup, PlaceOrder } from '@qb/contracts';
import { Hono } from 'hono';
import type { AppEnv } from '../../env';
import { clientIp, parseBody } from '../../lib/request';
import { services } from '../../services';
import { ORDER_VIEW_CACHE_CONTROL } from './orders.constants';

/** `/store/orders`: placing an online order and its customer looking it up. */
export const ordersController = new Hono<AppEnv>()
  .post('/', async (c) => {
    const request = await parseBody(c, PlaceOrder);
    return c.json(await services(c.env).orders.placeOrder(request), 201);
  })

  // POST, not GET: the secret and the phone digits stay out of URLs and logs.
  .post('/lookup', async (c) => {
    const lookup = await parseBody(c, OrderLookup);
    const order = await services(c.env).orders.findOrderForCustomer(lookup, clientIp(c));
    c.header('Cache-Control', ORDER_VIEW_CACHE_CONTROL);
    return c.json(order);
  });
