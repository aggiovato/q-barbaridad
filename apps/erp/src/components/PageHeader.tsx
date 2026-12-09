import type { ReactNode } from 'react';
import { pageTitle } from '../lib/page-title';

export interface PageHeaderProps {
  title: string;
  /** One line under the title: what the screen is for, or a count. */
  children?: ReactNode;
  /** Beside the title on wide screens, under it on phones: a link to a related screen. */
  aside?: ReactNode;
}

/** A screen's heading and the tab's title, as the store's pages head theirs. */
export function PageHeader({ title, children, aside }: PageHeaderProps) {
  return (
    <header className="mb-6 flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
      <title>{pageTitle(title)}</title>
      <div className="min-w-0">
        <h1 className="text-heading font-bold text-balance">{title}</h1>
        {children && <p className="mt-1 text-ink-muted">{children}</p>}
      </div>
      {aside}
    </header>
  );
}
