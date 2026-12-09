import { useId } from 'react';
import { ShoppingCart } from 'lucide-react';
import { cents } from '@qb/domain';
import { Button, cn, panelClass, plural } from '@qb/ui/components';
import { formatPrice } from '../../../lib/money';
import { clearTicket } from '../actions/ticket';
import type { Ticket, TicketItem } from '../hooks/use-ticket';
import { TicketLineRow } from './TicketLineRow';

export interface TicketPanelProps {
  ticket: Ticket | undefined;
  onWeigh: (item: TicketItem) => void;
  onCharge: () => void;
  /** `panel` beside the products (tablet, desktop); `sheet` inside the phone's sheet. */
  variant?: 'panel' | 'sheet';
}

/**
 * The sale being rung up, as the store's «Tu cesta»: its lines (scrolling inside, so the total and
 * «Cobrar» stay in view), the total and the one action. Charging waits while a line may no
 * longer be sold.
 */
export function TicketPanel({ ticket, onWeigh, onCharge, variant = 'panel' }: TicketPanelProps) {
  const id = useId();
  const items = ticket?.items ?? [];
  const empty = items.length === 0;
  const blocked = items.some((item) => item.retired);
  const sheet = variant === 'sheet';
  return (
    <section
      aria-labelledby={sheet ? undefined : id}
      aria-label={sheet ? 'Venta' : undefined}
      className={cn('flex flex-col', !sheet && cn(panelClass('none'), 'max-h-[calc(100dvh-3rem)]'))}
    >
      {!sheet && (
        <header className="flex items-center justify-between gap-3 border-b border-line px-5 py-4">
          <h2 id={id} className="text-title font-bold">
            Venta
          </h2>
          <span
            className={cn(
              'rounded-full px-2.5 py-0.5 text-caption font-bold tabular-nums',
              empty ? 'bg-canvas text-ink-muted' : 'bg-accent text-on-accent',
            )}
          >
            {plural(items.length, 'producto', 'productos')}
          </span>
        </header>
      )}
      {empty ? (
        <div className="px-5 py-10 text-center">
          <span className="mx-auto grid size-16 place-items-center rounded-full bg-well">
            <ShoppingCart
              aria-hidden="true"
              className="size-8 text-accent-text"
              strokeWidth={1.75}
            />
          </span>
          <p className="mt-3 font-semibold text-ink-strong">Venta vacía</p>
          <p className="mx-auto mt-1 max-w-[24ch] text-small text-ink-muted">
            Toca un producto o búscalo para añadirlo.
          </p>
        </div>
      ) : (
        <ul className="min-h-0 flex-1 overflow-y-auto px-5">
          {items.map((item) => (
            <TicketLineRow key={item.product.id} item={item} onWeigh={onWeigh} />
          ))}
        </ul>
      )}
      <footer className="grid gap-3 border-t border-line px-5 py-4">
        <p className="flex items-baseline justify-between gap-3" aria-live="polite">
          <span className="font-semibold text-ink-muted">Total</span>
          <span className="text-heading font-bold tabular-nums">
            {formatPrice(ticket?.total ?? cents(0))}
          </span>
        </p>
        {blocked && (
          <p className="text-small font-semibold text-danger">
            Quita los productos que ya no se venden para poder cobrar.
          </p>
        )}
        <Button size="lg" className="w-full" disabled={empty || blocked} onClick={onCharge}>
          Cobrar
        </Button>
        {!empty && (
          <Button variant="ghost" className="w-full" onClick={() => void clearTicket()}>
            Vaciar la venta
          </Button>
        )}
      </footer>
    </section>
  );
}
