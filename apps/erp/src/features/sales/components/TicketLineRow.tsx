import { formatQty, qty, QTY_SCALE, units } from '@qb/domain';
import { RemoveButton, Stepper, cn } from '@qb/ui/components';
import { formatPrice } from '../../../lib/money';
import { removeFromTicket, setTicketQty } from '../actions/ticket';
import { notifyTicket } from '../actions/ticket';
import type { TicketItem } from '../hooks/use-ticket';
import { availableOf, leftText } from '../../../lib/stock';
import { isLoose } from '../selling';

export interface TicketLineRowProps {
  item: TicketItem;
  /** Opens the quantity dialog for a loose line. */
  onWeigh: (item: TicketItem) => void;
}

/**
 * A line of the sale: name, price each, the quantity control (a stepper for packs, the weighed
 * amount for loose goods; 44 px, as every touch target) and the line's amount. Says in words
 * when it takes more than is left, and when it may no longer be sold.
 */
export function TicketLineRow({ item, onWeigh }: TicketLineRowProps) {
  const { product } = item;
  const loose = isLoose(product);
  // A line taken off (the bin, or «−» at one) can come back from the notice.
  const removed = (before: Parameters<typeof notifyTicket>[1]) =>
    notifyTicket(`Quitaste ${product.name} de la venta`, before);
  return (
    <li className="grid gap-2 border-b border-line py-3 last:border-b-0">
      <div className="flex items-start justify-between gap-3">
        <p className="min-w-0">
          <span
            className={cn('block font-semibold text-ink-strong', item.retired && 'line-through')}
          >
            {product.name}
          </span>
          <span className="block text-caption text-ink-muted tabular-nums">
            {formatPrice(item.unitPrice)}
            {loose ? ` el ${product.unit}` : ' c/u'}
          </span>
        </p>
        <span className="font-bold whitespace-nowrap text-ink-strong tabular-nums">
          {formatPrice(item.amount)}
        </span>
      </div>
      <div className="flex items-center justify-between gap-3">
        {loose ? (
          <button
            type="button"
            onClick={() => onWeigh(item)}
            aria-label={`Cambiar la cantidad de ${product.name}: ${formatQty(item.qty, product.unit)}`}
            className="h-control rounded-control bg-accent-soft px-3 font-bold text-accent-text tabular-nums hover:bg-[color-mix(in_oklab,var(--color-accent)_14%,transparent)]"
          >
            {formatQty(item.qty, product.unit)}
          </button>
        ) : (
          <Stepper
            value={item.qty / QTY_SCALE}
            max={999}
            label={product.name}
            from="la venta"
            onChange={async (next) => {
              const before = await setTicketQty(product.id, units(next));
              if (next <= 0) removed(before);
            }}
          />
        )}
        <RemoveButton
          label={`Eliminar ${product.name} de la venta`}
          onClick={async () => removed(await removeFromTicket(product.id))}
        />
      </div>
      {item.retired ? (
        <p className="text-caption font-semibold text-danger">
          Ya no se vende: quítalo de la venta.
        </p>
      ) : (
        item.short && (
          <p className="text-caption font-semibold text-warning">
            {availableOf(product) > 0
              ? `Solo ${leftText(qty(availableOf(product)), product.unit).toLowerCase()} en existencias.`
              : 'Sin existencias registradas.'}
          </p>
        )
      )}
    </li>
  );
}
