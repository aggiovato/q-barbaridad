import { useId } from 'react';
import { NavLink } from 'react-router';
import { cn, panelClass } from '@qb/ui/components';
import { NAV } from '../nav';

/**
 * The sections as a titled side panel (from 1280 px), the same shape as the store's «Categorías»:
 * each icon on a mint disc, the current one tinted teal with `aria-current` from NavLink. From
 * 1024 to 1279 px it is a rail of icons (names kept for screen readers and as tooltips), so a
 * landscape tablet gives its width to the work.
 */
export function SideNav() {
  const id = useId();
  return (
    <nav aria-labelledby={id} className={cn(panelClass('none'), 'p-3 lg:max-xl:p-2')}>
      <h2
        id={id}
        className="px-3 pt-1 pb-2 lg:max-xl:sr-only text-caption font-bold tracking-[0.1em] text-ink-muted uppercase"
      >
        Secciones
      </h2>
      <ul className="space-y-0.5">
        {NAV.map(({ to, label, Icon }) => (
          <li key={to}>
            <NavLink
              to={to}
              title={label}
              className={({ isActive }) =>
                cn(
                  'group/item flex h-12 items-center gap-3 rounded-control pr-3 pl-2 font-semibold transition-colors duration-150 lg:max-xl:justify-center lg:max-xl:px-0',
                  isActive ? 'bg-accent-soft text-accent-text' : 'text-ink-strong hover:bg-canvas',
                )
              }
            >
              <span className="grid size-9 shrink-0 place-items-center rounded-full bg-well group-aria-[current=page]/item:bg-surface">
                <Icon aria-hidden="true" className="size-[1.125rem] text-accent-text" />
              </span>
              <span className="lg:max-xl:sr-only">{label}</span>
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
