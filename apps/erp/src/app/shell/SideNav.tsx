import { useId } from 'react';
import { NavLink } from 'react-router';
import { cn, MENU_HEADING_CLASS, panelClass } from '@qb/ui/components';
import { useOpenOrders } from '../../features/home';
import { NAV } from '../nav';

/**
 * The sections as a titled side panel (from 1280 px), the same shape as the store's «Categorías»:
 * each icon on a disc, the current one teal with `aria-current` from NavLink. From 1024 to 1279 px
 * it narrows to a rail with each name under its icon (as the phone's tab bar), so a landscape
 * tablet gives its width to the work without hiding the names behind tooltips touch never shows.
 */
export function SideNav() {
  const id = useId();
  const openOrders = useOpenOrders();
  return (
    <nav aria-labelledby={id} className={cn(panelClass('none'), 'p-3 lg:max-xl:p-1.5')}>
      <h2 id={id} className={cn(MENU_HEADING_CLASS, 'lg:max-xl:sr-only')}>
        Secciones
      </h2>
      <ul className="space-y-0.5">
        {NAV.map(({ to, label, Icon, countsOrders }) => (
          <li key={to}>
            <NavLink
              to={to}
              end={to === '/'}
              viewTransition
              className={({ isActive }) =>
                cn(
                  'group/item relative flex h-12 items-center gap-3 rounded-control pr-3 pl-2 font-semibold transition-colors duration-150',
                  'lg:max-xl:h-auto lg:max-xl:flex-col lg:max-xl:gap-1 lg:max-xl:px-1 lg:max-xl:py-2 lg:max-xl:text-caption',
                  isActive ? 'bg-accent-soft text-accent-text' : 'text-ink-strong hover:bg-canvas',
                )
              }
            >
              <span className="grid size-9 shrink-0 place-items-center rounded-full bg-well text-accent-text group-aria-[current=page]/item:bg-accent group-aria-[current=page]/item:text-on-accent">
                <Icon aria-hidden="true" className="size-[1.125rem]" />
              </span>
              <span className="min-w-0 flex-1">
                {label}
                {countsOrders && openOrders > 0 && (
                  <span className="sr-only">, {openOrders} por atender</span>
                )}
              </span>
              {countsOrders && openOrders > 0 && (
                <span
                  aria-hidden="true"
                  className="grid h-6 min-w-6 place-items-center rounded-full bg-promo px-1.5 text-caption font-bold text-on-promo tabular-nums lg:max-xl:absolute lg:max-xl:top-1 lg:max-xl:right-1 lg:max-xl:h-5 lg:max-xl:min-w-5"
                >
                  {openOrders > 99 ? '99+' : openOrders}
                </span>
              )}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
