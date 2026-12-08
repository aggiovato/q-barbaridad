import { useId } from 'react';
import { Store } from 'lucide-react';
import { Link } from 'react-router';
import { buttonClass, cn, panelClass } from '@qb/ui/components';
import { plural } from '../../../lib/plural';
import { useOrderLines, useOrderSummary } from '../order-store';
import { OrderLineRow } from './OrderLineRow';
import { OrderTotals } from './OrderTotals';

/**
 * «Tu cesta» beside the catalog on wide screens: editable lines, the total and «Reservar pedido».
 * The line list scrolls inside the panel so the total and the action stay in view.
 */
export function OrderPanel() {
  const id = useId();
  const lines = useOrderLines();
  const { items, total } = useOrderSummary();
  const empty = lines.length === 0;
  return (
    <section
      data-order-panel
      aria-labelledby={id}
      className={cn(panelClass('none'), 'flex max-h-[calc(100dvh-3rem)] flex-col')}
    >
      <header className="flex items-center justify-between gap-3 border-b border-line px-5 py-4">
        <h2 id={id} className="text-title font-bold">
          Tu cesta
        </h2>
        <span
          data-basket-target="panel"
          className={cn(
            'rounded-full px-2.5 py-0.5 text-caption font-bold tabular-nums transition-colors duration-200',
            empty ? 'bg-canvas text-ink-muted' : 'bg-promo text-on-promo',
          )}
        >
          {plural(items, 'artículo', 'artículos')}
        </span>
      </header>
      {empty ? (
        <div className="px-5 py-10 text-center">
          <img
            src="/art/empty-basket-384.webp"
            width={384}
            height={384}
            alt=""
            loading="lazy"
            decoding="async"
            className="mx-auto size-24"
          />
          <p className="mt-4 font-semibold text-ink-strong">Tu cesta está vacía</p>
          <p className="mx-auto mt-1 max-w-[22ch] text-small text-ink-muted">
            Pulsa «Añadir» en un producto y aparecerá aquí.
          </p>
        </div>
      ) : (
        <ul className="min-h-0 flex-1 overflow-y-auto px-5">
          {lines.map((line) => (
            <OrderLineRow key={line.slug} line={line} variant="compact" />
          ))}
        </ul>
      )}
      <footer className="border-t border-line px-5 pt-4 pb-5">
        {!empty && <OrderTotals total={total} pickup className="mb-4 text-small" />}
        {empty ? (
          <Link to="/catalogo" className={cn(buttonClass('outline'), 'w-full')}>
            Ver el catálogo
          </Link>
        ) : (
          <Link to="/reservar" className={cn(buttonClass('primary', 'lg'), 'w-full')}>
            Reservar pedido
          </Link>
        )}
        <p className="mt-3 flex items-start gap-2 text-caption text-ink-muted">
          <Store className="mt-0.5 size-4 shrink-0 text-accent-text" aria-hidden="true" />
          Al reservar recibes un número. Pagas al recoger en la tienda.
        </p>
      </footer>
    </section>
  );
}
