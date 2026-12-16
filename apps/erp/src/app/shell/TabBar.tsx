import { NavLink, useLocation } from 'react-router';
import { useOpenOrders } from '../../features/home';
import { TABS } from '../nav';
import { setNavDirection } from './nav-direction';

/**
 * The sections as a tab bar under the thumb (below 1024 px), above the home indicator. Its
 * height is `--spacing-tab-bar` (index.css), which everything floating above it reads.
 * Moving between sections is one gesture: the current tab's pill slides to the new tab (a shared
 * view transition, `tab-pill`), the content slides in from the side it lies on, and the new icon
 * gives a small pop. Still under reduced motion. «Pedidos» carries how many store orders wait.
 */
export function TabBar() {
  const { pathname } = useLocation();
  const openOrders = useOpenOrders();
  return (
    <nav
      aria-label="Secciones"
      className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-surface pb-[env(safe-area-inset-bottom)] shadow-bar [view-transition-name:tab-bar] lg:hidden"
    >
      <ul className="mx-auto grid max-w-xl grid-cols-5">
        {TABS.map(({ to, label, Icon, countsOrders }) => {
          const count = countsOrders ? openOrders : 0;
          return (
            <li key={to}>
              <NavLink
                to={to}
                viewTransition
                onClick={() => setNavDirection(pathname, to)}
                className="group/tab flex h-tab-bar flex-col items-center justify-center gap-1.5 text-caption font-semibold text-ink-muted transition-colors duration-150 hover:text-ink-strong aria-[current=page]:text-accent-text"
              >
                {({ isActive }) => (
                  <>
                    <span className="relative grid h-8 w-16 place-items-center">
                      {isActive && (
                        <span
                          aria-hidden="true"
                          className="absolute inset-0 rounded-full bg-accent-soft [view-transition-name:tab-pill]"
                        />
                      )}
                      {/* Each icon and the count are their own layers, over the sliding pill. */}
                      <Icon
                        aria-hidden="true"
                        className="relative size-[1.375rem] group-aria-[current=page]/tab:animate-tab-pop"
                        style={{ viewTransitionName: `tab-icon${to.replaceAll('/', '-')}` }}
                      />
                      {count > 0 && (
                        <span
                          aria-hidden="true"
                          className="absolute -top-1 right-2 grid h-5 min-w-5 place-items-center rounded-full bg-promo px-1 text-caption leading-none font-bold text-on-promo tabular-nums ring-2 ring-surface [view-transition-name:tab-count]"
                        >
                          {count > 99 ? '99+' : count}
                        </span>
                      )}
                    </span>
                    <span>
                      {label}
                      {count > 0 && <span className="sr-only">, {count} por atender</span>}
                    </span>
                  </>
                )}
              </NavLink>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
