import type { ButtonHTMLAttributes } from 'react';
import { Check } from 'lucide-react';
import { cn } from '../lib/cn';

export interface ChoiceChipProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'type'> {
  /** Whether it is the current choice: teal, with a tick (never colour alone). */
  pressed: boolean;
}

/**
 * A quick choice as a pill that fills in one tap (an amount, a quantity, a reason): a button with
 * `aria-pressed`, shaped and coloured like `ChipCheckbox`, 44 px tall.
 */
export function ChoiceChip({ pressed, className, children, ...button }: ChoiceChipProps) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      className={cn(
        'inline-flex h-control items-center gap-1.5 rounded-full border px-4 font-semibold whitespace-nowrap tabular-nums transition-colors duration-150',
        pressed
          ? 'border-accent bg-accent text-on-accent'
          : 'border-line-control bg-surface text-ink-strong hover:border-accent',
        className,
      )}
      {...button}
    >
      {pressed && <Check aria-hidden="true" className="-ml-1 size-4" strokeWidth={3} />}
      {children}
    </button>
  );
}
