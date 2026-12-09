import type { Cents } from '../money/money.types';

/** Where an online order stands; see `transition` for the moves between them. */
export const ORDER_STATUSES = [
  'placed',
  'ready',
  'out_for_delivery',
  'picked_up',
  'delivered',
  'cancelled',
  'expired',
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

/** What can happen to an order: staff move it, the server expires it. */
export const ORDER_EVENTS = [
  'prepare',
  'dispatch',
  'return',
  'pick_up',
  'deliver',
  'cancel',
  'expire',
] as const;

export type OrderEvent = (typeof ORDER_EVENTS)[number];

/** `standard` holds the order about three hours; `full_day` holds it until closing, for a fee. */
export const ORDER_HOLDS = ['standard', 'full_day'] as const;

export type OrderHold = (typeof ORDER_HOLDS)[number];

/** Picked up at the shop, or brought home for a fee. */
export const ORDER_FULFILMENTS = ['pickup', 'delivery'] as const;

export type OrderFulfilment = (typeof ORDER_FULFILMENTS)[number];

/** The shop's prices for holding an order all day and for delivery. */
export interface OrderFees {
  fullDay: Cents;
  delivery: Cents;
}
