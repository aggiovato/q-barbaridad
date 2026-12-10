import { useState } from 'react';
import { CircleCheck } from 'lucide-react';
import { cents, DomainError, parseMoney, type Cents } from '@qb/domain';
import { Button, TextField, cn } from '@qb/ui/components';
import { Dialog } from '../../../components/Dialog';
import { formatPrice } from '../../../lib/money';
import { NOTES } from '../sales.constants';
import { changeSuggestions } from '../selling';

export interface ChargeDialogProps {
  open: boolean;
  total: Cents;
  /** Records the sale; resolves with what was charged. */
  onConfirm: () => Promise<Cents>;
  onClose: () => void;
}

type Step = { kind: 'charge' } | { kind: 'done'; total: Cents; change: Cents | undefined };

/**
 * Charging in cash: the total, what the customer hands over (typed or a quick amount) and the
 * change, then «Confirmar venta». The amount received only helps give change; it is not
 * recorded. After the sale: what was charged and the change, and a new sale.
 *
 * On phones it rises as a sheet, with «Confirmar venta» under the thumb. The focus starts in
 * «Recibido» and Enter confirms. A tap outside does not close it once an amount is typed.
 */
export function ChargeDialog({ open, total, onConfirm, onClose }: ChargeDialogProps) {
  const [step, setStep] = useState<Step>({ kind: 'charge' });
  const [received, setReceived] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();

  const paid = parseMoney(received);
  const change = paid === undefined ? undefined : cents(paid - total);

  const close = () => {
    setStep({ kind: 'charge' });
    setReceived('');
    setError(undefined);
    onClose();
  };

  const confirm = async () => {
    setBusy(true);
    setError(undefined);
    try {
      const charged = await onConfirm();
      setStep({
        kind: 'done',
        total: charged,
        change: change !== undefined && change > 0 ? change : undefined,
      });
    } catch (failure) {
      setError(
        failure instanceof DomainError
          ? 'La venta tiene un producto que ya no se vende o una cantidad no válida. Revísala.'
          : 'No se pudo guardar la venta. Vuelve a intentarlo.',
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog
      open={open}
      onClose={close}
      title={step.kind === 'done' ? 'Venta registrada' : 'Cobrar'}
      variant="sheet"
      dismissible={received === '' || step.kind === 'done'}
    >
      {step.kind === 'done' ? (
        <div className="grid gap-4 p-5 text-center">
          <span className="mx-auto grid size-16 place-items-center rounded-full bg-success-soft">
            <CircleCheck aria-hidden="true" className="size-8 text-success" />
          </span>
          <p>
            <span className="block text-small text-ink-muted">Cobrado</span>
            <span className="text-heading font-bold tabular-nums">{formatPrice(step.total)}</span>
          </p>
          {step.change !== undefined && (
            <p className="rounded-card bg-well px-4 py-3">
              <span className="block text-small text-ink-muted">Cambio</span>
              <span className="text-heading font-bold text-accent-text tabular-nums">
                {formatPrice(step.change)}
              </span>
            </p>
          )}
          <p className="text-small text-ink-muted">
            Guardada en este dispositivo; se envía sola al sincronizar.
          </p>
          {/* oxlint-disable-next-line jsx-a11y/no-autofocus -- the dialog opens on this step's one action, as <dialog> would focus it anyway. */}
          <Button size="lg" className="w-full" onClick={close} autoFocus>
            Nueva venta
          </Button>
        </div>
      ) : (
        <form
          className="grid gap-4 p-5"
          onSubmit={(event) => {
            event.preventDefault();
            if (!busy) void confirm();
          }}
        >
          <p className="text-center">
            <span className="block text-small text-ink-muted">Total a cobrar</span>
            <span className="text-display font-bold tabular-nums">{formatPrice(total)}</span>
          </p>
          <TextField
            label="Recibido (CUP)"
            hint="Opcional: para calcular el cambio."
            inputMode="decimal"
            enterKeyHint="done"
            // oxlint-disable-next-line jsx-a11y/no-autofocus -- charging starts by typing what the customer hands over.
            autoFocus
            autoComplete="off"
            value={received}
            onChange={(event) => setReceived(event.target.value)}
            placeholder="0"
          />
          <div
            role="group"
            aria-label="Importes recibidos rápidos"
            className="flex flex-wrap gap-2"
          >
            {changeSuggestions(total, NOTES).map((amount, index) => (
              <button
                key={amount}
                type="button"
                onClick={() => setReceived(String(amount / 100))}
                aria-pressed={paid === amount}
                className={cn(
                  'h-control rounded-full border px-4 font-semibold tabular-nums transition-colors',
                  paid === amount
                    ? 'border-accent bg-accent text-on-accent'
                    : 'border-line-control bg-surface text-ink-strong hover:border-accent',
                )}
              >
                {index === 0 ? 'Exacto' : formatPrice(amount)}
              </button>
            ))}
          </div>
          <p
            aria-live="polite"
            className={cn(
              'flex items-baseline justify-between gap-3 rounded-card px-4 py-3',
              change !== undefined && change < 0 ? 'bg-warning-soft' : 'bg-well',
            )}
          >
            <span className="font-semibold text-ink-muted">
              {change !== undefined && change < 0 ? 'Faltan' : 'Cambio'}
            </span>
            <span
              className={cn(
                'text-heading font-bold tabular-nums',
                change !== undefined && change < 0 ? 'text-warning' : 'text-accent-text',
              )}
            >
              {change === undefined ? '—' : formatPrice(cents(Math.abs(change)))}
            </span>
          </p>
          {error && (
            <p
              role="alert"
              className="rounded-control bg-danger-soft px-3 py-2 text-small text-danger"
            >
              {error}
            </p>
          )}
          <Button type="submit" size="lg" className="w-full" disabled={busy}>
            {busy ? 'Guardando…' : 'Confirmar venta'}
          </Button>
        </form>
      )}
    </Dialog>
  );
}
