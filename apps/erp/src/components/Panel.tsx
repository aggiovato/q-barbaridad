import { useId, type ReactNode } from 'react';
import { cn, panelClass } from '@qb/ui/components';

export interface PanelProps {
  title: string;
  /** Beside the title: a count or a state. */
  aside?: ReactNode;
  children: ReactNode;
  className?: string;
}

/** A titled section on a white panel, its heading over a hairline, as the store's «Tu cesta». */
export function Panel({ title, aside, children, className }: PanelProps) {
  const id = useId();
  return (
    <section aria-labelledby={id} className={cn(panelClass('none'), className)}>
      <header className="flex min-h-14 items-center justify-between gap-3 border-b border-line px-4 py-2 sm:px-5">
        <h2 id={id} className="text-title font-bold">
          {title}
        </h2>
        {aside}
      </header>
      <div className="grid gap-4 p-4 sm:p-5">{children}</div>
    </section>
  );
}
