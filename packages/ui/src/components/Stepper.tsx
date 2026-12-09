import { useState } from 'react';
import { Minus, Plus } from 'lucide-react';
import { cn } from '../lib/cn';

/**
 * Quantity control: minus, count, plus. `label` names the product so each button reads «Añadir uno
 * de Arroz». `size="md"` is the 44 px touch target; `sm` (36 px) is for dense desktop panels.
 * `stretch` spreads the three cells across the parent's width (card footers), so swapping an add
 * button for the stepper never changes the card's size. The count rolls up when it grows and down
 * when it shrinks (only on a change, never on first render).
 */
export interface StepperProps {
  value: number;
  onChange: (next: number) => void;
  label: string;
  max?: number;
  size?: 'md' | 'sm';
  stretch?: boolean;
  /** Where the item sits, for the remove button's name: «la cesta» (store), «la venta» (ERP). */
  from?: string;
  className?: string;
}

export function Stepper({
  value,
  onChange,
  label,
  max = 99,
  size = 'md',
  stretch = false,
  from = 'la cesta',
  className,
}: StepperProps) {
  // The roll's direction, adjusted during render when the value changes (no effect, no ref).
  const [previous, setPrevious] = useState(value);
  const [direction, setDirection] = useState<'up' | 'down' | null>(null);
  if (value !== previous) {
    setPrevious(value);
    setDirection(value > previous ? 'up' : 'down');
  }

  const cell = cn(
    'grid shrink-0 place-items-center rounded-control transition-[background-color,color,transform] duration-150 motion-safe:active:scale-90 disabled:cursor-not-allowed disabled:opacity-35 disabled:active:scale-100',
    size === 'md' ? 'size-control' : 'size-9',
  );
  const icon = size === 'md' ? 'size-5' : 'size-4';
  return (
    <div
      className={cn(
        'items-center rounded-control bg-accent-soft',
        stretch ? 'flex w-full justify-between' : 'inline-flex',
        className,
      )}
    >
      <button
        type="button"
        className={cn(
          cell,
          'text-accent-text hover:bg-[color-mix(in_oklab,var(--color-accent)_14%,transparent)]',
        )}
        data-part="minus"
        onClick={() => onChange(Math.max(0, value - 1))}
        aria-label={value === 1 ? `Quitar ${label} de ${from}` : `Quitar uno de ${label}`}
      >
        <Minus className={icon} strokeWidth={2.5} aria-hidden="true" />
      </button>
      <output
        className={cn(
          'min-w-8 overflow-hidden text-center font-bold tabular-nums text-ink-strong',
          size === 'md' ? 'text-lead' : 'text-body',
        )}
        aria-live="polite"
        aria-label={`${value} de ${label}`}
      >
        <span
          key={value}
          className={cn(
            'block',
            direction === 'up' && 'animate-digit-up',
            direction === 'down' && 'animate-digit-down',
          )}
        >
          {value}
        </span>
      </output>
      <button
        type="button"
        className={cn(cell, 'bg-accent text-on-accent hover:bg-accent-hover')}
        data-part="plus"
        onClick={() => onChange(Math.min(max, value + 1))}
        disabled={value >= max}
        aria-label={`Añadir uno de ${label}`}
      >
        <Plus className={icon} strokeWidth={2.5} aria-hidden="true" />
      </button>
    </div>
  );
}
