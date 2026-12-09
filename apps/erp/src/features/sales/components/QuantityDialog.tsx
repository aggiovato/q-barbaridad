import { useState, type FormEvent } from 'react';
import { formatQty, isSellableQty, lineAmount, parseQty, qty, type Qty } from '@qb/domain';
import { Button, TextField, cn } from '@qb/ui/components';
import { Dialog } from '../../../components/Dialog';
import type { ProductRow } from '../../../db/db.types';
import { formatPrice } from '../../../lib/money';
import { LOOSE_PRESETS } from '../sales.constants';
import { sellingPrice } from '../selling';

export interface QuantityDialogProps {
  /** The loose product being weighed; none closes the dialog. */
  product: ProductRow | undefined;
  /** `add` puts more on the sale; `set` corrects a line already there. */
  mode: 'add' | 'set';
  /** The line's quantity when correcting it (thousandths). */
  current?: number;
  onConfirm: (amount: Qty) => void;
  onClose: () => void;
}

const asText = (amount: number) => formatQty(qty(amount), 'u').replace(/ u$/, '');

/** How much of a loose product: typed (comma or dot decimals) or a quick amount, priced live. */
export function QuantityDialog({
  product,
  mode,
  current,
  onConfirm,
  onClose,
}: QuantityDialogProps) {
  return (
    <Dialog open={product !== undefined} onClose={onClose} title={product?.name ?? ''}>
      {product && (
        <QuantityForm
          key={product.id}
          product={product}
          mode={mode}
          current={current}
          onConfirm={onConfirm}
        />
      )}
    </Dialog>
  );
}

function QuantityForm({
  product,
  mode,
  current,
  onConfirm,
}: Omit<QuantityDialogProps, 'product' | 'onClose'> & { product: ProductRow }) {
  const [text, setText] = useState(current ? asText(current) : '');
  const [tried, setTried] = useState(false);
  const amount = parseQty(text);
  const valid = amount !== undefined && isSellableQty(amount, product.unit);
  const price = sellingPrice(product);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    setTried(true);
    if (valid) onConfirm(amount);
  };

  return (
    <form onSubmit={submit} className="grid gap-4 p-5">
      <p className="text-small text-ink-muted">
        {formatPrice(price)} el {product.unit}
      </p>
      <TextField
        label={`Cantidad (${product.unit})`}
        inputMode="decimal"
        autoComplete="off"
        value={text}
        onChange={(event) => setText(event.target.value)}
        placeholder="1,5"
        error={tried && !valid ? 'Escribe una cantidad mayor que 0, como 1,5.' : undefined}
      />
      <div role="group" aria-label="Cantidades rápidas" className="flex flex-wrap gap-2">
        {LOOSE_PRESETS.map((preset) => (
          <button
            key={preset}
            type="button"
            onClick={() => setText(asText(preset))}
            aria-pressed={amount === preset}
            className={cn(
              'h-control rounded-full border px-4 font-semibold tabular-nums transition-colors',
              amount === preset
                ? 'border-accent bg-accent text-on-accent'
                : 'border-line-control bg-surface text-ink-strong hover:border-accent',
            )}
          >
            {asText(preset)} {product.unit}
          </button>
        ))}
      </div>
      <p className="flex items-baseline justify-between rounded-card bg-well px-4 py-3">
        <span className="text-ink-muted">Importe</span>
        <output className="text-title font-bold tabular-nums">
          {valid ? formatPrice(lineAmount(price, amount)) : '—'}
        </output>
      </p>
      <Button type="submit" size="lg" className="w-full">
        {mode === 'add' ? 'Añadir a la venta' : 'Guardar cantidad'}
      </Button>
    </form>
  );
}
