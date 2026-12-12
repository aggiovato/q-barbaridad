import { discountPercent, formatQty, qty, QTY_SCALE } from '@qb/domain';
import { OfferTag, cn } from '@qb/ui/components';
import type { ProductRow } from '../../../db/db.types';
import { formatPrice } from '../../../lib/money';
import { sellingPrice } from '../../../lib/product';
import { stockNote, stockText } from '../../../lib/stock';
import { isLoose } from '../selling';

export interface ProductTileProps {
  product: ProductRow;
  /** How much of it the sale already holds (thousandths), to show on the tile. */
  inTicket?: number;
  onPick: (product: ProductRow) => void;
}

/**
 * A product to tap at the counter, dressed like the store's card: the name at the top; at the
 * foot the unit for loose goods («Por lb») and the stock in words when little or nothing is
 * left, then the price charged, with the list price struck and the store's offer sticker when
 * there is an offer. A sold-out tile is dimmed but still adds (the shelf may know better than
 * the records). A pack adds one; loose goods ask how much. The button's name says all of it,
 * the quantity already on the sale included, since it replaces the tile's text for screen
 * readers.
 */
export function ProductTile({ product, inTicket = 0, onPick }: ProductTileProps) {
  const loose = isLoose(product);
  const out = stockNote(product) === 'out';
  const stock = stockText(product);
  const price = sellingPrice(product);
  const percent =
    product.offerPrice === null ? null : discountPercent(product.offerPrice, product.price);
  const unit = loose ? `Por ${product.unit}` : null;
  const held =
    inTicket > 0
      ? loose
        ? formatQty(qty(inTicket), product.unit)
        : `×${inTicket / QTY_SCALE}`
      : null;
  const name = [
    `${product.name}, ${formatPrice(price)}${loose ? ` el ${product.unit}` : ''}`,
    percent !== null && `oferta del ${percent} %, antes ${formatPrice(product.price)}`,
    stock?.toLowerCase(),
    inTicket > 0 &&
      `${loose ? formatQty(qty(inTicket), product.unit) : inTicket / QTY_SCALE} en la venta`,
  ]
    .filter(Boolean)
    .join(', ');
  return (
    <button
      type="button"
      onClick={() => onPick(product)}
      aria-label={name}
      className={cn(
        'group @container relative flex h-full min-h-24 w-full flex-col rounded-card bg-surface p-3 text-left shadow-card transition-[box-shadow,transform] duration-150 hover:shadow-pop motion-safe:active:scale-[0.98]',
        inTicket > 0 && 'ring-2 ring-accent',
      )}
    >
      <span
        className={cn(
          'line-clamp-2 font-semibold',
          out ? 'text-ink-muted' : 'text-ink-strong',
          held && 'pr-10',
        )}
      >
        {product.name}
      </span>
      {/*
       * The foot hangs from the bottom, so unit and price sit level in every tile of a row. With
       * an offer the whole foot keeps clear of the sticker, which grows with the tile (its own
       * container query): 44 px on a phone's tile, 52 px from 11rem. Below 9.5rem (a 320 px
       * phone) a price would not fit beside it: the sticker rises beside the unit and stock
       * lines instead, and the price takes the full width. The foot is never shorter than the
       * sticker it holds, so the sticker never climbs into the name or the count.
       */}
      <span
        className={cn(
          'mt-auto flex flex-col justify-end pt-2',
          percent !== null &&
            'min-h-11 pr-11 @[11rem]:min-h-13 @[11rem]:pr-13 @max-[9.5rem]:min-h-18 @max-[9.5rem]:pr-0',
        )}
      >
        {(unit || stock) && (
          <span
            className={cn(
              'block text-caption text-ink-muted',
              percent !== null && '@max-[9.5rem]:pr-11',
            )}
          >
            {unit}
            {stock && (
              // Its own line on a narrow tile, never an orphaned «·».
              <span className="font-semibold text-warning @max-[9.5rem]:block">
                {unit && <span className="@max-[9.5rem]:hidden"> · </span>}
                {stock}
              </span>
            )}
          </span>
        )}
        <span className="block pt-1">
          {/* Wraps in reverse: the price stays on the bottom line, the list price goes above it. */}
          <span className="flex min-w-0 flex-wrap-reverse items-baseline gap-x-2">
            <span
              className={cn(
                'font-bold whitespace-nowrap tabular-nums',
                out ? 'text-ink-muted' : 'text-ink-strong',
              )}
            >
              {formatPrice(price)}
            </span>
            {percent !== null && (
              <span className="text-caption whitespace-nowrap text-ink-faint tabular-nums line-through">
                {formatPrice(product.price)}
              </span>
            )}
          </span>
        </span>
      </span>
      {/* Out of the flow, so an offer never makes its tile taller or moves its price. */}
      {percent !== null && (
        <OfferTag percent={percent} className="absolute right-2 bottom-2 @max-[9.5rem]:bottom-10" />
      )}
      {held && (
        <span
          aria-hidden="true"
          className="absolute top-2 right-2 rounded-full bg-accent px-2 py-0.5 text-caption font-bold text-on-accent tabular-nums"
        >
          {held}
        </span>
      )}
    </button>
  );
}
