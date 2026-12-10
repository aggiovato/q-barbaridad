import { Trash2 } from 'lucide-react';
import { cn } from '../lib/cn';

export interface RemoveButtonProps {
  /** The whole action, named for screen readers: «Eliminar Arroz de la cesta». */
  label: string;
  onClick: () => void;
  /** Matches the stepper beside it: `md` is the 44 px control, `sm` 36 px for dense panels. */
  size?: 'md' | 'sm';
  className?: string;
}

/** Removes a line (basket, sale) at once: a quiet bin that turns to danger on hover. */
export function RemoveButton({ label, onClick, size = 'md', className }: RemoveButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className={cn(
        'grid shrink-0 place-items-center rounded-control text-ink-muted hover:bg-danger-soft hover:text-danger',
        size === 'md' ? 'size-control' : 'size-9',
        className,
      )}
    >
      <Trash2 aria-hidden="true" className={size === 'md' ? 'size-5' : 'size-4'} />
    </button>
  );
}
