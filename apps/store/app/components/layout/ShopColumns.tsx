import { ViewTransition, type ReactNode } from 'react';
import { CategoryMenu } from '../../features/catalog';
import { OrderPanel } from '../../features/order';
import { HelpCard } from './HelpCard';

export interface ShopColumnsProps {
  children: ReactNode;
}

/**
 * The marketplace frame for browsing pages: categories on the left and «Tu cesta» on the right
 * from 1280 px; below that, category chips on top and the sticky order bar at the bottom. The
 * columns are named view transitions, so they hold still while the page between them changes.
 */
export function ShopColumns({ children }: ShopColumnsProps) {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-6 xl:grid-cols-[15rem_minmax(0,1fr)_20rem] 2xl:grid-cols-[17.5rem_minmax(0,1fr)_23rem]">
      <aside className="hidden xl:block">
        <ViewTransition name="shop-menu" default="none" share="auto">
          <div className="sticky top-6 space-y-4">
            <CategoryMenu variant="sidebar" />
            <HelpCard />
          </div>
        </ViewTransition>
      </aside>
      <div className="min-w-0 space-y-8">
        <ViewTransition name="shop-chips" default="none" share="auto">
          <div className="xl:hidden">
            <CategoryMenu variant="chips" />
          </div>
        </ViewTransition>
        {children}
      </div>
      <aside className="hidden xl:block" aria-label="Cesta">
        <ViewTransition name="shop-basket" default="none" share="auto">
          <div className="sticky top-6">
            <OrderPanel />
          </div>
        </ViewTransition>
      </aside>
    </div>
  );
}
