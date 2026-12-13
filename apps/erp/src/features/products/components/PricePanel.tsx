import { formatQty, parseMoney, type BasisPoints } from '@qb/domain';
import { ChipCheckbox, cn, TextField } from '@qb/ui/components';
import type { ProductRow } from '../../../db/db.types';
import { Callout } from '../../../components/Callout';
import { Panel } from '../../../components/Panel';
import { formatPrice } from '../../../lib/money';
import { availableText, RECOUNT_TEXT, stockNote } from '../../../lib/stock';
import { fieldId, type ProductDraftState } from '../hooks/use-product-draft';
import { draftOfferPrice, marginNote } from '../products';
import { MARGIN_INK } from './margin-ink';

export interface PricePanelProps {
  form: ProductDraftState;
  minimum: BasisPoints;
  /** The product being edited: its stock is shown as facts. None while creating. */
  product?: ProductRow;
}

/** The margin a price leaves, under its field; each figure kept whole on one line. */
function MarginLine({ note }: { note: ReturnType<typeof marginNote> | undefined }) {
  if (!note?.text) return null;
  return (
    <p className={cn('mt-1 text-small font-semibold', MARGIN_INK[note.tone])}>
      {note.tone === 'loss' ? 'Bajo costo: ' : ''}
      {note.text}
    </p>
  );
}

/** A figure that is not typed here, drawn as tall as a field so a row of them lines up. */
function Fact({ label, value, className }: { label: string; value: string; className?: string }) {
  return (
    <div>
      <dt className="font-semibold text-ink-strong">{label}</dt>
      <dd
        className={cn(
          'mt-1.5 flex h-field items-center text-lead font-semibold tabular-nums',
          className,
        )}
      >
        {value}
      </dd>
    </div>
  );
}

/** What the shelf holds once the product exists: what can be sold, what is there, what is held. */
function StockFacts({ product }: { product: ProductRow }) {
  const note = stockNote(product);
  return (
    <>
      <dl className="grid grid-cols-2 gap-4 border-t border-line pt-4 sm:grid-cols-3">
        <Fact
          label="Disponible"
          value={availableText(product)}
          className={cn(note === 'out' && 'text-danger', note === 'low' && 'text-warning')}
        />
        <Fact label="En el estante" value={formatQty(product.onHand, product.unit)} />
        {product.reserved > 0 && (
          <Fact label="En pedidos" value={formatQty(product.reserved, product.unit)} />
        )}
      </dl>
      {product.onHand < 0 && <Callout tone="danger">{RECOUNT_TEXT}</Callout>}
    </>
  );
}

/**
 * «Precio y existencias», the same creating and editing: the cost (typed when creating; the last
 * purchase's, as a fact, when editing), the price with the margin it leaves, the offer as a
 * switch and a percent with the price it leaves, then the stock (typed once when creating,
 * facts afterwards). Fields are as narrow as their values; the units sit inside them.
 */
export function PricePanel({ form, minimum, product }: PricePanelProps) {
  const { draft, set, errors, creating, cost } = form;
  const price = parseMoney(draft.price);
  const offer = draftOfferPrice(draft);
  const note = (amount: typeof price) =>
    cost !== undefined && amount ? marginNote(cost, amount, minimum) : undefined;
  return (
    <Panel title="Precio y existencias">
      <div className="grid grid-cols-2 items-start gap-4 sm:grid-cols-3">
        {creating ? (
          <TextField
            id={fieldId('cost')}
            label="Costo"
            suffix="CUP"
            inputMode="decimal"
            autoComplete="off"
            value={draft.cost}
            error={errors.cost}
            onChange={(event) => set('cost', event.target.value)}
          />
        ) : (
          <dl>
            <Fact label="Último costo" value={cost === undefined ? '—' : formatPrice(cost)} />
          </dl>
        )}
        <div>
          <TextField
            id={fieldId('price')}
            label="Precio"
            suffix="CUP"
            inputMode="decimal"
            autoComplete="off"
            value={draft.price}
            error={errors.price}
            onChange={(event) => set('price', event.target.value)}
          />
          {!errors.price && <MarginLine note={note(price)} />}
        </div>
        {creating && (
          <TextField
            id={fieldId('openingStock')}
            label="Hay ahora"
            suffix={draft.unit}
            placeholder="0"
            inputMode="decimal"
            autoComplete="off"
            value={draft.openingStock}
            error={errors.openingStock}
            onChange={(event) => set('openingStock', event.target.value)}
            className="max-sm:col-span-2 max-sm:max-w-[calc(50%-0.5rem)]"
          />
        )}
      </div>

      {/* The offer, on the price's grid: a switch, and while on, the percent and what it leaves. */}
      <div className="grid grid-cols-2 items-end gap-4 sm:grid-cols-3">
        <ChipCheckbox
          label="En oferta"
          checked={draft.offerActive}
          onChange={(event) => set('offerActive', event.target.checked)}
          className="mb-0.5 justify-self-start"
        />
        {draft.offerActive && (
          <TextField
            id={fieldId('offerPercent')}
            label="Descuento"
            suffix="%"
            inputMode="numeric"
            autoComplete="off"
            maxLength={2}
            value={draft.offerPercent}
            error={errors.offerPercent}
            onChange={(event) => set('offerPercent', event.target.value)}
          />
        )}
        {offer !== undefined && !errors.offerPercent && (
          <div className="max-sm:col-span-2">
            <p className="text-small text-ink-muted">
              Queda en{' '}
              <span className="font-semibold text-ink-strong tabular-nums">
                {formatPrice(offer)}
              </span>
            </p>
            <MarginLine note={note(offer)} />
          </div>
        )}
      </div>

      {product && <StockFacts product={product} />}
    </Panel>
  );
}
