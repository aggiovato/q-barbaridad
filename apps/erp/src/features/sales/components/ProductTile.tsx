import { formatQty, qty } from '@qb/domain';
import { Badge, cn } from '@qb/ui/components';
import type { ProductRow } from '../../../db/db.types';
import { formatPrice } from '../../../lib/money';
import { availableOf, isLoose, sellingPrice, stockNote } from '../selling';

export interface ProductTileProps {
  product: ProductRow;
  /** How much of it the sale already holds (thousandths), to show on the tile. */
  inTicket?: number;
  onPick: (product: ProductRow) => void;
}

/**
 * A product to tap at the counter: name, unit, price (the offer when there is one) and a stock
 * note when little or nothing is left. A pack adds one; loose goods ask how much. Lifts on
 * intent, like the store's cards.
 */
export function ProductTile({ product, inTicket = 0, onPick }: ProductTileProps) {
  const note = stockNote(product);
  const offer = product.offerPrice !== null;
  const loose = isLoose(product);
  return (
    <button
      type="button"
      onClick={() => onPick(product)}
      aria-label={`${product.name}, ${formatPrice(sellingPrice(product))}${loose ? ` el ${product.unit}` : ''}`}
      className={cn(
        'relative flex min-h-28 w-full flex-col rounded-card bg-surface p-3 text-left shadow-card transition-[box-shadow,transform] duration-150 hover:shadow-pop motion-safe:active:scale-[0.98]',
        inTicket > 0 && 'ring-2 ring-accent',
      )}
    >
      <span className="line-clamp-2 pr-8 font-semibold text-ink-strong">{product.name}</span>
      <span className="text-caption text-ink-muted">
        {loose ? `Por ${product.unit}` : 'Por unidad'}
      </span>
      <span className="mt-auto flex flex-wrap items-end justify-between gap-x-2 gap-y-1 pt-2">
        <span
          className={cn(
            'font-bold whitespace-nowrap tabular-nums',
            offer ? 'text-promo-text' : 'text-ink-strong',
          )}
        >
          {formatPrice(sellingPrice(product))}
        </span>
        {note === 'out' && <Badge tone="warning">Agotado</Badge>}
        {note === 'low' && (
          <Badge tone="warning">Quedan {formatQty(availableOf(product), product.unit)}</Badge>
        )}
        {!note && offer && <Badge tone="promo">Oferta</Badge>}
      </span>
      {inTicket > 0 && (
        <span className="absolute top-2 right-2 rounded-full bg-accent px-2 py-0.5 text-caption font-bold text-on-accent tabular-nums">
          {loose ? formatQty(qty(inTicket), product.unit) : `×${inTicket / 1000}`}
          <span className="sr-only"> en la venta</span>
        </span>
      )}
    </button>
  );
}
