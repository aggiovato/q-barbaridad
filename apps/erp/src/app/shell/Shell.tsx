import { Outlet } from 'react-router';
import { ShellHeader } from './ShellHeader';
import { SideNav } from './SideNav';
import { TabBar } from './TabBar';
import { UpdatePrompt } from './UpdatePrompt';

/**
 * The signed-in frame, in the store's shape: its header and awning on top, then the sections in
 * a side panel beside the content from 1024 px (the store's categories · content), or a tab bar
 * at the bottom below that.
 */
export function Shell() {
  return (
    <div className="min-h-dvh bg-canvas">
      <ShellHeader />
      <div className="px-4 pt-11 pb-[calc(4.5rem+2rem+env(safe-area-inset-bottom))] sm:px-6 sm:pt-14 lg:grid lg:grid-cols-[4.5rem_minmax(0,1fr)] xl:grid-cols-[15rem_minmax(0,1fr)] lg:items-start lg:gap-8 lg:px-8 lg:pb-12 2xl:grid-cols-[17.5rem_minmax(0,1fr)]">
        <aside className="max-lg:hidden lg:sticky lg:top-6">
          <SideNav />
        </aside>
        <main className="min-w-0">
          <UpdatePrompt />
          <Outlet />
        </main>
      </div>
      <TabBar />
    </div>
  );
}
