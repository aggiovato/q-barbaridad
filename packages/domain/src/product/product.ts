import { DomainError } from '../errors';
import type { Qty } from '../quantity/quantity';
import { qty } from '../quantity/quantity';

/**
 * A product is never deleted. Its lifecycle is the owner's choice: active (sold), paused (kept,
 * not offered) or retired (out of the range, kept for history). «Sold out» is not a state: it is
 * read from the stock, so the two can never disagree.
 */
export const LIFECYCLES = ['active', 'paused', 'retired'] as const;
export type Lifecycle = (typeof LIFECYCLES)[number];

export const LIFECYCLE_ACTIONS = ['pause', 'resume', 'retire', 'reactivate'] as const;
export type LifecycleAction = (typeof LIFECYCLE_ACTIONS)[number];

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
