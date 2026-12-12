import { useState } from 'react';
import { ReceiptText } from 'lucide-react';
import { Link } from 'react-router';
import { Badge, Button, buttonClass, cn, EmptyState, panelClass } from '@qb/ui/components';
import { IconDisc } from '../../../components/IconDisc';
import { ScreenBar } from '../../../components/ScreenBar';
import { UnsentBadge } from '../../sync';
import { formatPrice } from '../../../lib/money';
import { formatTime } from '../../../lib/time';
import { useTodaySales, type TodaySale } from '../hooks/use-today-sales';
import { VoidSaleDialog } from './VoidSaleDialog';

/** «Arroz, Jabón de baño y 1 más». */
function summary(sale: TodaySale) {
  const shown = sale.lines.slice(0, 2).map((line) => line.name);
  const rest = sale.lines.length - shown.length;
  return rest > 0 ? `${shown.join(', ')} y ${rest} más` : shown.join(', ');
}

/** Today's sales, newest first: when, what, how much, and voiding one with a reason. */
export function TodaySalesScreen() {
  const today = useTodaySales();
  const [voiding, setVoiding] = useState<TodaySale>();
  const sales = today?.sales ?? [];
  return (
    <>
      <ScreenBar title="Ventas de hoy" back={{ to: '/vender', label: 'Vender' }} />
      {/* Nothing until the day is read, so an empty list never flashes. */}
      {!today ? null : sales.length === 0 ? (
        <EmptyState
          level="h2"
          title="Aún no hay ventas hoy"
          art={<IconDisc Icon={ReceiptText} />}
          action={
            <Link to="/vender" className={buttonClass('primary')}>
              Vender
            </Link>
          }
        >
          Las ventas de este dispositivo aparecen aquí en cuanto se cobran.
        </EmptyState>
      ) : (
        <>
          <p aria-live="polite" className="mb-3 font-semibold tabular-nums">
            {today.summary}
          </p>
          <ul className={cn(panelClass('none'), 'divide-y divide-line')}>
            {sales.map((sale) => (
              <li key={sale.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-5 py-4">
                <span className="w-12 shrink-0 font-semibold text-ink-muted tabular-nums">
                  {formatTime(sale.soldAt)}
                </span>
                <p className="min-w-0 flex-1 basis-48">
                  <span
                    className={cn('block truncate text-ink-strong', sale.voided && 'line-through')}
                  >
                    {summary(sale)}
                  </span>
                  {sale.voided && (
                    <span className="block text-caption text-ink-muted">
                      Anulada: {sale.voided.reason}
                    </span>
                  )}
                </p>
                <span className="ml-auto flex items-center gap-2">
                  {sale.voided && <Badge tone="danger">Anulada</Badge>}
                  {!sale.voided && sale.unsent && <UnsentBadge />}
                  <span
                    className={cn(
                      'w-24 text-right font-bold tabular-nums',
                      sale.voided ? 'text-ink-muted line-through' : 'text-ink-strong',
                    )}
                  >
                    {formatPrice(sale.total)}
                  </span>
                  {!sale.voided && (
                    <Button variant="ghost" onClick={() => setVoiding(sale)}>
                      Anular
                      <span className="sr-only"> la venta de las {formatTime(sale.soldAt)}</span>
                    </Button>
                  )}
                </span>
              </li>
            ))}
          </ul>
        </>
      )}
      <VoidSaleDialog sale={voiding} onClose={() => setVoiding(undefined)} />
    </>
  );
}
