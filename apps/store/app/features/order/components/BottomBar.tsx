import type { HTMLAttributes } from 'react';
import { cn } from '@qb/ui/components';

export type BottomBarProps = HTMLAttributes<HTMLDivElement>;

/**
 * The phone's sticky bottom bar (basket bar, product buy bar): above the page, clear of the home
 * indicator. `data-order-bar` lets the footer and the toast make room for it while it is shown.
 */
export function BottomBar({ className, ...rest }: BottomBarProps) {
  return (
    <div
      data-order-bar
      className={cn(
        'animate-rise fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface-raised px-4 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] shadow-pop',
        className,
      )}
      {...rest}
    />
  );
}
