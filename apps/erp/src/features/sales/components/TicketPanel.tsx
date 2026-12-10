import { useId } from 'react';
import { ShoppingCart } from 'lucide-react';
import { cents } from '@qb/domain';
import { Button, cn, panelClass, plural } from '@qb/ui/components';
import { notify } from '../sales-store';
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
 * The sale being rung up, as the store's «Tu cesta»: its lines (scrolling inside, in the panel and
 * in the phone's sheet alike, so the total and «Cobrar» stay in view), the total and the one
 * action. «Vaciar» sits in the header, away from «Cobrar», and can be undone. Charging waits
 * while a line may no longer be sold.
 *
 * Beside the products the panel is as tall as the screen allows below the app's header (and
 * above the tab bar under 1024 px), so «Cobrar» is in view when the screen opens.
 */
export function TicketPanel({ ticket, onWeigh, onCharge, variant = 'panel' }: TicketPanelProps) {
  const id = useId();
  const items = ticket?.items ?? [];
  const empty = items.length === 0;
  const blocked = items.some((item) => item.retired);
  const sheet = variant === 'sheet';
  const clear = async () => notify('Venta vaciada', await clearTicket());
  return (
    <section
      aria-labelledby={sheet ? undefined : id}
      aria-label={sheet ? 'Venta' : undefined}
      className={cn(
        'flex min-h-0 flex-col',
        sheet
          ? 'flex-1'
          : cn(
              panelClass('none'),
              'max-h-[calc(100dvh-var(--sell-top)-4.5rem-env(safe-area-inset-bottom))] lg:max-h-[calc(100dvh-var(--sell-top))]',
            ),
      )}
    >
      {(!sheet || !empty) && (
        <header
          className={cn(
            'flex shrink-0 items-center gap-3 border-b border-line',
            sheet ? 'px-5 py-1.5' : 'py-2.5 pr-2.5 pl-5',
          )}
        >
          {!sheet && (
            <h2 id={id} className="text-title font-bold">
              Venta
            </h2>
          )}
          <span
            className={cn(
              'rounded-full px-2.5 py-0.5 text-caption font-bold tabular-nums',
              empty ? 'bg-canvas text-ink-muted' : 'bg-accent text-on-accent',
            )}
          >
            {plural(ticket?.count ?? 0, 'artículo', 'artículos')}
          </span>
          {!empty && (
            <Button variant="ghost" className="ml-auto" onClick={() => void clear()}>
              Vaciar
            </Button>
          )}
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
      <footer className="grid shrink-0 gap-3 border-t border-line px-5 py-4">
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
      </footer>
    </section>
  );
}
