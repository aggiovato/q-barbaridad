import type {
  NewOrder,
  NewOrderLine,
  OrderLineRecord,
  OrderRecord,
  ProductRecord,
  ReservationOutcome,
  ShopSettings,
} from './orders.types';

/** Online orders, their lines and the goods they hold. */
export interface OrdersRepository {
  findById(id: string): Promise<OrderRecord | undefined>;
  findByCode(code: string): Promise<OrderRecord | undefined>;
  linesOf(orderId: string): Promise<OrderLineRecord[]>;
  shopSettings(): Promise<ShopSettings>;
  productsByIds(ids: string[]): Promise<ProductRecord[]>;
  nextOrderNumber(): Promise<number>;
  insertWithReservation(
    order: NewOrder,
    lines: NewOrderLine[],
    now: number,
  ): Promise<ReservationOutcome>;
  /** Held orders whose time ran out. Orders out for delivery are on their way and never expire. */
  dueForExpiry(now: number): Promise<{ id: string }[]>;
  /** Marks an order expired and frees what it held, together. */
  expire(orderId: string, now: number): Promise<void>;
}
