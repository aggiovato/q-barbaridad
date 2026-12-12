import { ChevronUp } from 'lucide-react';
import { plural } from '@qb/ui/components';
import { BottomBar } from '../../../components/BottomBar';
import { formatPrice } from '../../../lib/money';
import type { Ticket } from '../hooks/use-ticket';

export interface TicketBarProps {
  ticket: Ticket | undefined;
  onOpen: () => void;
}

/**
 * The sale on a phone: the screen's bottom bar, with what it holds and the total; it opens the
 * whole sale. Filled with the action teal, not the chrome: in dark the chrome is the canvas, and
 * the way to the sale must stand out from the tiles it floats over. Hidden while the sale is
 * empty, as the store's basket bar is (and the notices then come down with it).
 */
export function TicketBar({ ticket, onOpen }: TicketBarProps) {
  if (!ticket || ticket.items.length === 0) return null;
  return (
    <BottomBar on="phone" tone="accent">
      <button
        type="button"
        onClick={onOpen}
        className="-mx-3 -my-2 flex min-h-14 flex-1 items-center gap-3 rounded-panel px-4 text-left hover:bg-accent-hover"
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
    </BottomBar>
  );
}
