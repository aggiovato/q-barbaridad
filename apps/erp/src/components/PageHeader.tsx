import type { ReactNode } from 'react';
import { pageTitle } from '../lib/page-title';

export interface PageHeaderProps {
  title: string;
  /** One line under the title: what the screen is for, or a count. */
  children?: ReactNode;
}

/** A screen's heading and the tab's title, as the store's pages head theirs. */
export function PageHeader({ title, children }: PageHeaderProps) {
  return (
    <header className="mb-6">
      <title>{pageTitle(title)}</title>
      <h1 className="text-heading font-bold text-balance">{title}</h1>
      {children && <p className="mt-1 text-ink-muted">{children}</p>}
    </header>
  );
}
