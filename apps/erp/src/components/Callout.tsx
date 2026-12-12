import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import { cn } from '@qb/ui/components';

export interface CalloutProps {
  /** `danger`: something failed or must be fixed; `warning`: worth knowing; `info`: news. */
  tone: 'danger' | 'warning' | 'info';
  children: ReactNode;
  /** A leading icon (decorative). */
  Icon?: LucideIcon;
  /** The way out, at the end: a button or a link. */
  action?: ReactNode;
  /** `alert` for an error that appears after an action; `status` for news; none when static. */
  role?: 'alert' | 'status';
  className?: string;
}

const TONES = {
  danger: 'bg-danger-soft text-danger',
  warning: 'bg-warning-soft text-warning',
  info: 'bg-accent-soft text-ink',
} as const;

/** A message inside a screen or a dialog: tinted by what it is, its words first, always text. */
export function Callout({ tone, children, Icon, action, role, className }: CalloutProps) {
  return (
    <div
      role={role}
      className={cn(
        'flex flex-wrap items-center gap-x-3 gap-y-2 rounded-card px-4 py-3 text-small font-semibold',
        TONES[tone],
        className,
      )}
    >
      {Icon && <Icon aria-hidden="true" className="size-5 shrink-0" />}
      <div className="min-w-0 flex-1 basis-48">{children}</div>
      {action}
    </div>
  );
}
