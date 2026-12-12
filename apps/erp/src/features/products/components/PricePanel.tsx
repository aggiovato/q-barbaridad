import { parseMoney, type BasisPoints } from '@qb/domain';
import { cn, TextField } from '@qb/ui/components';
import { Panel } from '../../../components/Panel';
import { formatPrice } from '../../../lib/money';
import { fieldId, type ProductDraftState } from '../hooks/use-product-draft';
import { marginNote } from '../products';
import { MARGIN_INK } from './margin-ink';

export interface PricePanelProps {
  form: ProductDraftState;
  minimum: BasisPoints;
}

/** The margin a typed price leaves, under its field; each figure kept whole on one line. */
function MarginLine({ note }: { note: ReturnType<typeof marginNote> | undefined }) {
  if (!note?.text) return null;
  return (
    <p className={cn('mt-1 text-small font-semibold', MARGIN_INK[note.tone])}>
      {note.tone === 'loss' ? 'Por debajo del costo: ' : ''}
      {note.text}
    </p>
  );
}

/** «Existencias» when creating: what is on the shelf now; then sales, purchases and counts move it. */
export function OpeningStockPanel({ form }: { form: ProductDraftState }) {
  const { draft, set, errors } = form;
  return (
    <Panel title="Existencias">
      <TextField
        id={fieldId('openingStock')}
        label={`Existencias iniciales (${draft.unit})`}
        hint="Lo que hay ahora; vacío si aún no hay. Luego cambian con ventas, compras y recuentos."
        inputMode="decimal"
        autoComplete="off"
        className="sm:max-w-md"
        value={draft.openingStock}
        error={errors.openingStock}
        onChange={(event) => set('openingStock', event.target.value)}
      />
    </Panel>
  );
}

/**
 * «Precio»: the cost (typed when creating; the last purchase's, as a fact, when editing), the
 * price and the offer, each with the margin it leaves worked out as it is typed.
 */
export function PricePanel({ form, minimum }: PricePanelProps) {
  const { draft, set, errors, creating, cost } = form;
  const price = parseMoney(draft.price);
  const offer = parseMoney(draft.offerPrice);
  const note = (amount: typeof price) =>
    cost !== undefined && amount ? marginNote(cost, amount, minimum) : undefined;
  return (
    <Panel title="Precio">
      <div className="grid gap-4 sm:grid-cols-3">
        {creating ? (
          <TextField
            id={fieldId('cost')}
            label="Costo (CUP)"
            hint="Lo que te cuesta."
            inputMode="decimal"
            autoComplete="off"
            value={draft.cost}
            error={errors.cost}
            onChange={(event) => set('cost', event.target.value)}
          />
        ) : (
          <dl>
            <dt className="font-semibold text-ink-strong">Último costo</dt>
            <dd className="text-small text-ink-muted">Cambia con las compras.</dd>
            <dd className="mt-1.5 text-lead font-semibold tabular-nums">
              {cost === undefined ? '—' : formatPrice(cost)}
            </dd>
          </dl>
        )}
        <div>
          <TextField
            id={fieldId('price')}
            label="Precio (CUP)"
            hint="Lo que paga el cliente."
            inputMode="decimal"
            autoComplete="off"
            value={draft.price}
            error={errors.price}
            onChange={(event) => set('price', event.target.value)}
          />
          {!errors.price && <MarginLine note={note(price)} />}
        </div>
        <div>
          <TextField
            id={fieldId('offerPrice')}
            label="Oferta (CUP)"
            hint="Opcional. Vacío, sin oferta."
            inputMode="decimal"
            autoComplete="off"
            value={draft.offerPrice}
            error={errors.offerPrice}
            onChange={(event) => set('offerPrice', event.target.value)}
          />
          {!errors.offerPrice && <MarginLine note={note(offer)} />}
        </div>
      </div>
    </Panel>
  );
}
