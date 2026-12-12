import type { MarginTone } from '../products';

/** How a margin is inked: quiet when fine, warning under the shop's minimum, danger at a loss. */
export const MARGIN_INK: Record<MarginTone, string> = {
  ok: 'text-ink-muted',
  low: 'text-warning',
  loss: 'text-danger',
};
