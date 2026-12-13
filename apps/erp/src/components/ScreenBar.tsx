import { useEffect, useRef, type ReactNode } from 'react';
import { Link } from 'react-router';
import { ChevronLeft } from 'lucide-react';
import { buttonClass, cn } from '@qb/ui/components';
import { pageTitle } from '../lib/page-title';

export interface ScreenBarProps {
  /** The screen's name: its heading and the tab's title. */
  title: string;
  /** A sub-screen's way back, named after its parent («Productos»). */
  back?: { to: string; label: string };
  /**
   * A list screen leads with its search instead of a visible title (the heading stays for screen
   * readers): Vender, Productos.
   */
  search?: ReactNode;
  /** One or two controls at the end of the bar: «Hoy», «Nuevo». */
  actions?: ReactNode;
  /** A second row inside the bar, such as a list's filters. */
  below?: ReactNode;
  /** One line under the bar on wider screens: what the screen is for. */
  description?: ReactNode;
}

/**
 * Every screen's top, the same on all of them: one bar that stays at the top while the content
 * scrolls under it, on the canvas and a little wider than the column so cards pass beneath.
 * Back first, then the title or the search, then the actions; always the same height, so moving
 * between tabs never moves the top. Replaces a per-screen header.
 */
export function ScreenBar({ title, back, search, actions, below, description }: ScreenBarProps) {
  const bar = useRef<HTMLDivElement>(null);
  // Publishes the bar's height (`--screen-bar-h`), so what sticks under it (a table's column
  // labels) knows where to stop. The bar's height changes with the width and its filters.
  useEffect(() => {
    const element = bar.current;
    if (!element) return;
    const root = document.documentElement;
    const observer = new ResizeObserver(([entry]) => {
      if (entry)
        root.style.setProperty('--screen-bar-h', `${entry.borderBoxSize[0]?.blockSize ?? 0}px`);
    });
    observer.observe(element);
    return () => {
      observer.disconnect();
      root.style.removeProperty('--screen-bar-h');
    };
  }, []);
  return (
    <>
      <title>{pageTitle(title)}</title>
      {/* One column that never outgrows the screen (minmax(0,1fr)): an implicit grid column is
          `auto` and widens to its widest content's min-content, so a row of filters that does
          not wrap (it scrolls sideways on phones) would widen the bar and the page with it. */}
      <div
        ref={bar}
        className="sticky top-0 z-10 -mx-2 mb-2 grid grid-cols-[minmax(0,1fr)] gap-2 bg-canvas px-2 py-3"
      >
        <div className="flex min-h-field items-center gap-2">
          {back && (
            <Link
              to={back.to}
              aria-label={`Volver a ${back.label}`}
              // On phones only the chevron shows, in a field-tall square: responsive classes
              // override the size's padding (`cn` does not resolve conflicts).
              className={cn(buttonClass('outline', 'bar'), 'gap-1.5 max-sm:w-field max-sm:px-0')}
            >
              <ChevronLeft aria-hidden="true" className="size-5 shrink-0" />
              <span className="max-sm:sr-only">{back.label}</span>
            </Link>
          )}
          {search ? (
            <>
              <h1 className="sr-only">{title}</h1>
              {search}
            </>
          ) : (
            <h1 className="min-w-0 flex-1 text-title font-bold text-balance sm:text-heading">
              {title}
            </h1>
          )}
          {actions}
        </div>
        {below}
      </div>
      {description && <p className="mb-5 text-ink-muted max-sm:sr-only">{description}</p>}
    </>
  );
}

/** A control in the screen bar: the bar's height, icon and short label. */
export const barActionClass = (variant: 'primary' | 'outline' = 'outline') =>
  buttonClass(variant, 'bar');
