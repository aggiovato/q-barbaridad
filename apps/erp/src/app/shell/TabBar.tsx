import { NavLink } from 'react-router';
import { NAV } from '../nav';

/**
 * The sections as a tab bar under the thumb (below 1024 px), above the home indicator. Its
 * height is `--spacing-tab-bar` (index.css), which everything floating above it reads.
 */
export function TabBar() {
  return (
    <nav
      aria-label="Secciones"
      className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-surface pb-[env(safe-area-inset-bottom)] shadow-bar lg:hidden"
    >
      <ul className="mx-auto grid max-w-xl grid-cols-5">
        {NAV.map(({ to, label, Icon }) => (
          <li key={to}>
            <NavLink
              to={to}
              className="group/tab flex h-tab-bar flex-col items-center justify-center gap-1.5 text-caption font-semibold text-ink-muted transition-colors duration-150 hover:text-ink-strong aria-[current=page]:text-accent-text"
            >
              <span className="grid h-8 w-16 place-items-center rounded-full transition-colors duration-150 group-aria-[current=page]/tab:bg-accent-soft">
                <Icon aria-hidden="true" className="size-[1.375rem]" />
              </span>
              {label}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
