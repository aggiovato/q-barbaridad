import { useId } from 'react';
import { NavLink } from 'react-router';
import { cn, MENU_HEADING_CLASS, panelClass } from '@qb/ui/components';
import { NAV } from '../nav';

/**
 * The sections as a titled side panel (from 1280 px), the same shape as the store's «Categorías»:
 * each icon on a disc, the current one teal with `aria-current` from NavLink. From 1024 to 1279 px
 * it narrows to a rail with each name under its icon (as the phone's tab bar), so a landscape
 * tablet gives its width to the work without hiding the names behind tooltips touch never shows.
 */
export function SideNav() {
  const id = useId();
  return (
    <nav aria-labelledby={id} className={cn(panelClass('none'), 'p-3 lg:max-xl:p-1.5')}>
      <h2 id={id} className={cn(MENU_HEADING_CLASS, 'lg:max-xl:sr-only')}>
        Secciones
      </h2>
      <ul className="space-y-0.5">
        {NAV.map(({ to, label, Icon }) => (
          <li key={to}>
            <NavLink
              to={to}
              className={({ isActive }) =>
                cn(
                  'group/item flex h-12 items-center gap-3 rounded-control pr-3 pl-2 font-semibold transition-colors duration-150',
                  'lg:max-xl:h-auto lg:max-xl:flex-col lg:max-xl:gap-1 lg:max-xl:px-1 lg:max-xl:py-2 lg:max-xl:text-caption',
                  isActive ? 'bg-accent-soft text-accent-text' : 'text-ink-strong hover:bg-canvas',
                )
              }
            >
              <span className="grid size-9 shrink-0 place-items-center rounded-full bg-well text-accent-text group-aria-[current=page]/item:bg-accent group-aria-[current=page]/item:text-on-accent">
                <Icon aria-hidden="true" className="size-[1.125rem]" />
              </span>
              {label}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
