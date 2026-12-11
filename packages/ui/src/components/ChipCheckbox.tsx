import { Check } from 'lucide-react';
import type { InputHTMLAttributes } from 'react';
import { cn } from '../lib/cn';

/**
 * A filter chip that is a real checkbox: the native input carries semantics, keyboard (Space) and
 * the form value; the label draws the pill. Checked turns the chip teal with a white tick. Focus
 * rings the whole chip. The tick grows in as the chip fills. The chip is the hidden input's
 * containing block, so a chip inside a scrolling row never widens the page.
 */
export function ChipCheckbox({
  label,
  className,
  ...input
}: Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> & { label: string }) {
  return (
    <label
      className={cn(
        'group relative inline-flex h-control cursor-pointer items-center gap-2 rounded-full border border-line-control bg-surface pr-4 pl-3 font-semibold whitespace-nowrap text-ink-strong transition-[background-color,border-color,color,transform] duration-200 ease-out select-none hover:border-accent motion-safe:active:scale-[0.97]',
        'has-[:checked]:border-accent has-[:checked]:bg-accent has-[:checked]:text-on-accent',
        'has-[:focus-visible]:focus-ring',
        className,
      )}
    >
      <input type="checkbox" className="peer sr-only" {...input} />
      <span
        aria-hidden="true"
        className="grid size-5 place-items-center rounded-[6px] border-2 border-line-control bg-surface transition-colors duration-200 peer-checked:border-on-accent peer-checked:bg-transparent [&>svg]:scale-50 [&>svg]:opacity-0 [&>svg]:transition-[opacity,scale] [&>svg]:duration-200 [&>svg]:ease-out peer-checked:[&>svg]:scale-100 peer-checked:[&>svg]:opacity-100"
      >
        <Check className="size-3.5" strokeWidth={3.5} />
      </span>
      {label}
    </label>
  );
}
