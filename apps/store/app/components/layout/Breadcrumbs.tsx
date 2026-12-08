import { ChevronRight } from 'lucide-react';
import { Link } from 'react-router';

export interface BreadcrumbsProps {
  /** From the home page to this one; an item without `to` is the current page. */
  items: Array<{ label: string; to?: string }>;
}

/** Breadcrumb trail; the last item is the current page. */
export function Breadcrumbs({ items }: BreadcrumbsProps) {
  return (
    <nav aria-label="Ruta" className="text-small text-ink-muted">
      <ol className="flex flex-wrap items-center gap-1">
        {items.map((item, index) => (
          <li key={item.label} className="flex items-center gap-1">
            {index > 0 && <ChevronRight className="size-4 text-ink-faint" aria-hidden="true" />}
            {item.to ? (
              <Link
                to={item.to}
                className="inline-flex min-h-8 items-center hover:text-accent-text hover:underline"
              >
                {item.label}
              </Link>
            ) : (
              <span aria-current="page" className="font-semibold text-ink-strong">
                {item.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
