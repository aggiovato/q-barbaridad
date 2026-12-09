/**
 * A product is never deleted. Its lifecycle is the owner's choice: active (sold), paused (kept,
 * not offered) or retired (out of the range, kept for history). «Sold out» is not a state: it is
 * read from the stock, so the two can never disagree.
 */
export const LIFECYCLES = ['active', 'paused', 'retired'] as const;

export type Lifecycle = (typeof LIFECYCLES)[number];

export const LIFECYCLE_ACTIONS = ['pause', 'resume', 'retire', 'reactivate'] as const;

export type LifecycleAction = (typeof LIFECYCLE_ACTIONS)[number];
