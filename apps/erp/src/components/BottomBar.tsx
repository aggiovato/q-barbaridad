import type { ReactNode } from 'react';
import { cn } from '@qb/ui/components';

export interface BottomBarProps {
  children: ReactNode;
  /**
   * `phone`: only below 768 px (the sale, which has its own panel from there); `all`: on every
   * width, floating above the tab bar on phones and tablets and sticking to the bottom of the
   * content from 1024 px (a form's save bar).
   */
  on?: 'phone' | 'all';
  /** `accent`: the bar is one teal action (the sale), so it stands out from the tiles in dark. */
  tone?: 'surface' | 'accent';
  className?: string;
}

/**
 * The one bar a screen pins above the tab bar: a white panel with the pop shadow and a 12 px
 * inset, its status first and its actions last. It marks itself `data-bottom-bar`, so the shell
 * makes room for it under the content and the notices float above it.
 */
export function BottomBar({ children, on = 'all', tone = 'surface', className }: BottomBarProps) {
  return (
    <div
      data-bottom-bar={on}
      className={cn(
        'fixed inset-x-0 bottom-(--above-tab-bar) z-20 px-3 pb-3',
        on === 'phone' ? 'md:hidden' : 'lg:sticky lg:bottom-4 lg:mt-6 lg:px-0 lg:pb-0',
      )}
    >
      <div
        className={cn(
          'animate-rise flex min-h-14 items-center gap-3 rounded-panel px-3 py-2 shadow-pop',
          tone === 'surface' ? 'border border-line bg-surface' : 'bg-accent text-on-accent',
          className,
        )}
      >
        {children}
      </div>
    </div>
  );
}
