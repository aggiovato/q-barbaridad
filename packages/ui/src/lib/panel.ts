import { cn } from './cn';

export type PanelPadding = 'none' | 'md' | 'lg';

const PADDING: Record<PanelPadding, string> = {
  none: '',
  md: 'p-6',
  lg: 'p-6 sm:p-8',
};

/**
 * The white sheet every block of content sits on (the libreta's page): panel radius, surface and
 * the card shadow. A class, like `buttonClass`, so it dresses whatever element the content needs
 * (`section`, `form`, `nav`). `md` pads 24 px; `lg` opens to 32 px from `sm`; `none` leaves the
 * padding to the caller.
 */
export function panelClass(padding: PanelPadding = 'md'): string {
  return cn('rounded-panel bg-surface shadow-card', PADDING[padding]);
}
