import { DomainError } from '../errors';
import { cents } from '../money/money';
import type { Cents } from '../money/money.types';
import type { OrderEvent, OrderFees, OrderFulfilment, OrderHold, OrderStatus } from './order.types';

/**
 * An online order holds its goods (reserved, not moved) until it is picked up or delivered, when
 * it becomes an ordinary sale, or until it is cancelled or expires, which frees them.
 */

const NEXT: Record<OrderStatus, Partial<Record<OrderEvent, OrderStatus>>> = {
  placed: { prepare: 'ready', cancel: 'cancelled', expire: 'expired' },
  ready: {
    pick_up: 'picked_up',
    dispatch: 'out_for_delivery',
    cancel: 'cancelled',
    expire: 'expired',
  },
  out_for_delivery: { deliver: 'delivered', return: 'ready' },
  picked_up: {},
  delivered: {},
  cancelled: {},
  expired: {},
};

/**
 * The status after an event, or a `invalid_transition` error. Picking up needs a pickup order and
 * dispatching a delivery one; an order out for delivery does not expire while it is on its way.
 */
export function transition(
  order: { status: OrderStatus; fulfilment: OrderFulfilment },
  event: OrderEvent,
): OrderStatus {
  const to = NEXT[order.status][event];
  const wrongWay =
    (event === 'pick_up' && order.fulfilment !== 'pickup') ||
    (event === 'dispatch' && order.fulfilment !== 'delivery');
  if (!to || wrongWay) {
    throw new DomainError('invalid_transition', `Cannot ${event} a ${order.status} order`);
  }
  return to;
}

/** Orders that still hold their goods. */
export const holdsStock = (status: OrderStatus) =>
  status === 'placed' || status === 'ready' || status === 'out_for_delivery';

/** The fees an order adds to its goods: holding it all day, and bringing it home. */
export function orderFees(
  hold: OrderHold,
  fulfilment: OrderFulfilment,
  fees: OrderFees,
): { hold: Cents; delivery: Cents } {
  return {
    hold: hold === 'full_day' ? fees.fullDay : cents(0),
    delivery: fulfilment === 'delivery' ? fees.delivery : cents(0),
  };
}

/**
 * When a held order expires. Standard: `holdMinutes` after it was placed; the shop's opening
 * hours are pending definition, so the caller passes `closesAt` and the hold never outlives the
 * day it was placed in. Full day: at closing.
 */
export function holdUntil(
  placedAt: number,
  hold: OrderHold,
  { holdMinutes, closesAt }: { holdMinutes: number; closesAt: number },
): number {
  if (hold === 'full_day') return closesAt;
  return Math.min(placedAt + holdMinutes * 60_000, closesAt);
}
