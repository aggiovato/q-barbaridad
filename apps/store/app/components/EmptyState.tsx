import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { buttonClass, cn, panelClass } from '@qb/ui/components';

export interface EmptyStateProps {
  title: string;
  /** What happened and what to do about it, one or two short sentences. */
  children: ReactNode;
  /** The way out: one primary link. */
  action: { to: string; label: string };
  /** The page's own heading (`h1`), or a section of a page that already has one (`h2`). */
  level?: 'h1' | 'h2';
  /** A drawing above the title (decorative). */
  art?: ReactNode;
  className?: string;
}

/**
 * A page or section with nothing to show (empty basket, unknown order, an error): a centred panel
 * with the title, a short explanation and one way out.
 */
export function EmptyState({
  title,
  children,
  action,
  level: Heading = 'h1',
  art,
  className,
}: EmptyStateProps) {
  return (
    <div className={cn(panelClass('none'), 'px-6 py-14 text-center', className)}>
      {art}
      <Heading
        className={cn(
          'font-bold',
          Heading === 'h1' ? 'text-heading' : 'text-title',
          art !== undefined && 'mt-4',
        )}
      >
        {title}
      </Heading>
      <div className="mx-auto mt-2 max-w-[44ch] text-ink-muted">{children}</div>
      <Link to={action.to} className={cn(buttonClass('primary', 'lg'), 'mt-6')}>
        {action.label}
      </Link>
    </div>
  );
}
