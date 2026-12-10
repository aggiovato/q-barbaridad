import { useState, type FormEvent } from 'react';
import { Button, TextField, cn } from '@qb/ui/components';
import { Dialog } from '../../../components/Dialog';
import { formatPrice } from '../../../lib/money';
import { voidSale } from '../actions/void-sale';
import type { TodaySale } from '../hooks/use-today-sales';

const REASONS = ['Error al cobrar', 'Devolución', 'Venta repetida'];

export interface VoidSaleDialogProps {
  sale: TodaySale | undefined;
  onClose: () => void;
}

/** Voiding a sale: why (required, with common reasons to tap), then the goods go back. */
export function VoidSaleDialog({ sale, onClose }: VoidSaleDialogProps) {
  return (
    <Dialog open={sale !== undefined} onClose={onClose} title="Anular venta">
      {sale && <VoidForm key={sale.id} sale={sale} onDone={onClose} />}
    </Dialog>
  );
}

function VoidForm({ sale, onDone }: { sale: TodaySale; onDone: () => void }) {
  const [reason, setReason] = useState('');
  const [error, setError] = useState<string>();

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!reason.trim()) {
      setError('Escribe o elige el motivo.');
      return;
    }
    try {
      await voidSale(sale.id, reason);
      onDone();
    } catch {
      setError('No se pudo anular. Puede que ya esté anulada.');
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
        value={reason}
        onChange={(event) => setReason(event.target.value)}
        maxLength={500}
        error={error}
      />
      <div role="group" aria-label="Motivos frecuentes" className="flex flex-wrap gap-2">
        {REASONS.map((each) => (
          <button
            key={each}
            type="button"
            onClick={() => setReason(each)}
            aria-pressed={reason === each}
            className={cn(
              'h-control rounded-full border px-4 font-semibold transition-colors',
              reason === each
                ? 'border-accent bg-accent text-on-accent'
                : 'border-line-control bg-surface text-ink-strong hover:border-accent',
            )}
          >
            {each}
          </button>
        ))}
      </div>
      <Button type="submit" size="lg" className="w-full">
        Anular venta
      </Button>
    </form>
  );
}
