import type { ReactNode } from 'react';
import { cn } from '../lib/cn';

/** Small label on cards and lines: offers, stock, order state. Always text, never colour alone. */
export type BadgeTone = 'promo' | 'accent' | 'neutral' | 'success' | 'warning' | 'danger';

const TONES: Record<BadgeTone, string> = {
  promo: 'bg-promo text-on-promo',
  accent: 'bg-accent-soft text-accent-text',
  neutral: 'bg-canvas text-ink-muted',
  success: 'bg-success-soft text-success',
  warning: 'bg-warning-soft text-warning',
  danger: 'bg-danger-soft text-danger',
};

export function Badge({
  tone = 'neutral',
  children,
  className,
}: {
  tone?: BadgeTone;
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-caption font-bold',
        TONES[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
