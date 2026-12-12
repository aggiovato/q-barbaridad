import { useState, type FormEvent } from 'react';
import { Button, ChoiceChip, TextField } from '@qb/ui/components';
import { Callout } from '../../../components/Callout';
import { Dialog } from '../../../components/Dialog';
import { formatPrice } from '../../../lib/money';
import { notify } from '../../../lib/notice';
import { formatTime } from '../../../lib/time';
import { voidSale } from '../actions/void-sale';
import type { TodaySale } from '../hooks/use-today-sales';

const REASONS = ['Error al cobrar', 'Devolución', 'Venta repetida'];

export interface VoidSaleDialogProps {
  sale: TodaySale | undefined;
  onClose: () => void;
}

/**
 * Voiding a sale: why (required, with common reasons to tap), then the goods go back and a
 * notice says so. A sale is voided once; the button waits while it is being written.
 */
export function VoidSaleDialog({ sale, onClose }: VoidSaleDialogProps) {
  return (
    <Dialog open={sale !== undefined} onClose={onClose} title="Anular venta">
      {sale && <VoidForm key={sale.id} sale={sale} onDone={onClose} />}
    </Dialog>
  );
}

function VoidForm({ sale, onDone }: { sale: TodaySale; onDone: () => void }) {
  const [reason, setReason] = useState('');
  const [missing, setMissing] = useState(false);
  const [failed, setFailed] = useState(false);
  const [busy, setBusy] = useState(false);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (busy) return;
    if (!reason.trim()) {
      setMissing(true);
      return;
    }
    setBusy(true);
    setFailed(false);
    try {
      await voidSale(sale.id, reason);
      notify(`Anulaste la venta de las ${formatTime(sale.soldAt)}`);
      onDone();
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={(event) => void submit(event)} className="grid gap-4 p-5">
      <p className="text-ink-muted">
        La venta de{' '}
        <strong className="text-ink-strong tabular-nums">{formatPrice(sale.total)}</strong> queda en
        la lista marcada como anulada, y sus productos vuelven a las existencias.
      </p>
      <TextField
        label="Motivo"
        data-autofocus
        value={reason}
        onChange={(event) => {
          setReason(event.target.value);
          setMissing(false);
        }}
        maxLength={500}
        error={missing && !reason.trim() ? 'Escribe o elige el motivo.' : undefined}
      />
      <div role="group" aria-label="Motivos frecuentes" className="flex flex-wrap gap-2">
        {REASONS.map((each) => (
          <ChoiceChip key={each} pressed={reason === each} onClick={() => setReason(each)}>
            {each}
          </ChoiceChip>
        ))}
      </div>
      {failed && (
        <Callout tone="danger" role="alert">
          No se pudo anular. Puede que ya esté anulada.
        </Callout>
      )}
      <Button type="submit" variant="danger" size="lg" className="w-full" disabled={busy}>
        Anular venta
      </Button>
    </form>
  );
}
