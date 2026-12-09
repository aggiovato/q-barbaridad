import type { OrderLookup, OrderView, PlaceOrder, PlacedOrder } from '@qb/contracts';
import type { Clock } from '../../lib/clock';
import type { RateLimiter } from '../../lib/rate-limit/rate-limiter';
import type { OrdersRepository } from './orders.repository';

/** Online orders from the store: placing them, showing them to their customer, expiring them. */
export interface OrdersService {
  /**
   * Numbers the order and holds its goods. Resending the same id returns the order already
   * placed. If any line cannot be held, nothing is held and the error lists what is left.
   */
  placeOrder(request: PlaceOrder): Promise<PlacedOrder>;
  /**
   * The order as its customer sees it, if the code matches and so does the secret from the link
   * or the last four digits of the phone. A wrong guess and a missing order answer alike, and
   * wrong guesses count against the caller's IP.
   */
  findOrderForCustomer(lookup: OrderLookup, ip: string): Promise<OrderView>;
  /** Expires every held order whose time ran out and frees its goods; returns how many. */
  expireDueOrders(): Promise<number>;
}

export interface OrdersServiceDependencies {
  orders: OrdersRepository;
  limiter: RateLimiter;
  clock: Clock;
}
