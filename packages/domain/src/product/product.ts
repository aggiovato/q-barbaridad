import { DomainError } from '../errors';
import { qty } from '../quantity/quantity';
import type { Qty } from '../quantity/quantity.types';
import type { Lifecycle, LifecycleAction } from './product.types';

const NEXT: Record<Lifecycle, Partial<Record<LifecycleAction, Lifecycle>>> = {
  active: { pause: 'paused', retire: 'retired' },
  paused: { resume: 'active', retire: 'retired' },
  retired: { reactivate: 'active' },
};

export function changeLifecycle(from: Lifecycle, action: LifecycleAction): Lifecycle {
  const to = NEXT[from][action];
  if (!to) throw new DomainError('invalid_transition', `Cannot ${action} a ${from} product`);
  return to;
}

/** What can still be sold or reserved: stock on hand minus what open online orders hold. */
export const available = (onHand: Qty, reserved: Qty): Qty => qty(onHand - reserved);

export const isSoldOut = (onHand: Qty, reserved: Qty) => available(onHand, reserved) <= 0;

/**
 * Stock below zero is a fact, not an error: two devices offline can both sell the last unit, and
 * both sales happened. It is flagged so someone recounts.
 */
export const needsRecount = (onHand: Qty) => onHand < 0;
