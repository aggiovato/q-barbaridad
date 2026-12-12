import { Outlet } from 'react-router';
import { Notice } from '../../components/Notice';
import { ShellHeader } from './ShellHeader';
import { SideNav } from './SideNav';
import { TabBar } from './TabBar';
import { UpdatePrompt } from './UpdatePrompt';

/**
 * The signed-in frame, in the store's shape: its header and awning on top, then the sections in
 * a side panel beside the content from 1024 px (the store's categories · content), or a tab bar
 * at the bottom below that. When a screen pins its own bottom bar (`data-bottom-bar`), the
 * content and the one notice of the app make room for it (`--bottom-bar`, index.css).
 */
export function Shell() {
  return (
    <div className="min-h-dvh bg-canvas has-[[data-bottom-bar=all]]:[--bottom-bar:var(--spacing-bottom-bar)] max-md:has-[[data-bottom-bar=phone]]:[--bottom-bar:var(--spacing-bottom-bar)]">
      <a
        href="#contenido"
        className="sr-only z-50 rounded-control bg-surface px-4 py-3 font-semibold text-accent-text shadow-pop focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Saltar al contenido
      </a>
      <ShellHeader />
      <div className="px-4 pt-9 pb-[calc(var(--above-tab-bar)+var(--bottom-bar)+2rem)] sm:px-6 sm:pt-12 lg:grid lg:grid-cols-[6rem_minmax(0,1fr)] lg:items-start lg:gap-8 lg:px-8 lg:pb-12 xl:grid-cols-[15rem_minmax(0,1fr)] 2xl:grid-cols-[17.5rem_minmax(0,1fr)]">
        <aside className="max-lg:hidden lg:sticky lg:top-6">
          <SideNav />
        </aside>
        <main id="contenido" tabIndex={-1} className="min-w-0 focus:outline-none">
          <UpdatePrompt />
          <Outlet />
        </main>
      </div>
      <TabBar />
      <Notice />
    </div>
  );
}
