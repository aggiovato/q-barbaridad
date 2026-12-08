import { useId } from 'react';
import { LayoutGrid } from 'lucide-react';
import { NavLink } from 'react-router';
import { ProductArt, cn, panelClass } from '@qb/ui/components';
import { CATEGORIES, PRODUCTS, countByCategory } from '../data/catalog';

const ITEMS = [
  { slug: '', name: 'Todo el catálogo', art: null, count: PRODUCTS.length },
  ...CATEGORIES.map((category) => ({ ...category, count: countByCategory(category.slug) })),
];

const href = (slug: string) => (slug ? `/catalogo/${slug}` : '/catalogo');

export interface CategoryMenuProps {
  variant: 'sidebar' | 'chips';
}

/**
 * Categories as a titled side menu with counts (wide screens) or a row of chips (narrow screens).
 * The active item carries a teal bar and tint, plus `aria-current` from NavLink.
 */
export function CategoryMenu({ variant }: CategoryMenuProps) {
  const id = useId();
  if (variant === 'chips') {
    return (
      <nav aria-label="Categorías" className="scroller -mx-4 px-4 py-1 sm:-mx-6 sm:px-6">
        <ul className="flex gap-2">
          {ITEMS.map((item) => (
            <li key={item.slug}>
              <NavLink
                to={href(item.slug)}
                end
                className={({ isActive }) =>
                  cn(
                    'inline-flex h-control items-center gap-2 rounded-full border px-4 font-semibold whitespace-nowrap transition-colors',
                    isActive
                      ? 'border-accent bg-accent text-on-accent'
                      : 'border-line-control bg-surface text-ink-strong hover:border-accent',
                  )
                }
              >
                {item.slug ? item.name : 'Todo'}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    );
  }
  return (
    <nav aria-labelledby={id} className={cn(panelClass('none'), 'p-3')}>
      <h2
        id={id}
        className="px-3 pt-1 pb-2 text-caption font-bold tracking-[0.1em] text-ink-muted uppercase"
      >
        Categorías
      </h2>
      <ul className="space-y-0.5">
        {ITEMS.map((item) => (
          <li key={item.slug}>
            <NavLink
              to={href(item.slug)}
              end
              className={({ isActive }) =>
                cn(
                  'group/item relative flex h-12 items-center gap-3 rounded-control pr-3 pl-2 font-semibold transition-colors',
                  isActive ? 'bg-accent-soft text-accent-text' : 'text-ink-strong hover:bg-canvas',
                )
              }
            >
              <span className="grid size-9 shrink-0 place-items-center rounded-full bg-well group-aria-[current=page]/item:bg-surface">
                {item.art ? (
                  <ProductArt art={item.art} sizes="28px" shadow="edge" className="size-7" />
                ) : (
                  <LayoutGrid className="size-[1.125rem] text-accent-text" aria-hidden="true" />
                )}
              </span>
              <span className="min-w-0 flex-1 truncate">{item.name}</span>
              <span className="text-caption font-semibold text-ink-muted tabular-nums">
                {item.count}
                <span className="sr-only">{item.count === 1 ? ' producto' : ' productos'}</span>
              </span>
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
