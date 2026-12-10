import { ChevronUp } from 'lucide-react';
import { plural } from '@qb/ui/components';
import { formatPrice } from '../../../lib/money';
import type { Ticket } from '../hooks/use-ticket';

export interface TicketBarProps {
  ticket: Ticket | undefined;
  onOpen: () => void;
}

/**
 * The sale on a phone: a bar above the sections with what it holds and the total; it opens the
 * whole sale. Filled with the action teal, not the chrome: in dark the chrome is the canvas, and
 * the way to the sale must stand out from the tiles it floats over. Hidden while the sale is empty, as the store's basket bar is.
 */
export function TicketBar({ ticket, onOpen }: TicketBarProps) {
  if (!ticket || ticket.items.length === 0) return null;
  return (
    <div className="fixed inset-x-0 bottom-[calc(4.5rem+env(safe-area-inset-bottom))] z-20 px-3 pb-2 md:hidden">
      <button
        type="button"
        onClick={onOpen}
        className="animate-rise flex h-14 w-full items-center gap-3 rounded-card bg-accent pr-3 pl-4 text-left text-on-accent shadow-pop hover:bg-accent-hover"
      >
        <span className="min-w-0 flex-1">
          <span className="block text-caption">
            {plural(ticket.count, 'artículo', 'artículos')}
          </span>
          <span className="block font-bold tabular-nums">{formatPrice(ticket.total)}</span>
        </span>
        <span className="flex items-center gap-1 font-semibold">
          Ver venta
          <ChevronUp aria-hidden="true" className="size-5" />
        </span>
      </button>
    </div>
  );
}
