import type { Cents } from '@qb/domain';
import { formatMoney } from '@qb/domain';
import { cn } from '@qb/ui/components';
import { plural } from '../../../lib/plural';

export interface OrderTotalsProps {
  total: Cents;
  /** Shows the item count as its own row (the basket page's summary). */
  items?: number;
  /** Shows «Recogida en tienda · Gratis»: wherever the order is still being put together. */
  pickup?: boolean;
  label?: string;
  className?: string;
}

/**
 * An order's figures as one description list: optional rows, then the total under a rule. The
 * total is a live region, so a change of quantity anywhere is announced.
 */
export function OrderTotals({
  total,
  items,
  pickup = false,
  label = 'Total',
  className,
}: OrderTotalsProps) {
  return (
    <dl className={cn('space-y-2', className)}>
      {items !== undefined && (
        <div className="flex justify-between text-ink-muted">
          <dt>Artículos</dt>
          <dd className="tabular-nums">{plural(items, 'artículo', 'artículos')}</dd>
        </div>
      )}
      {pickup && (
        <div className="flex justify-between text-ink-muted">
          <dt>Recogida en tienda</dt>
          <dd className="font-semibold text-success">Gratis</dd>
        </div>
      )}
      <div className="flex items-baseline justify-between border-t border-line pt-3 text-title font-bold text-ink-strong">
        <dt>{label}</dt>
        <dd className="tabular-nums" aria-live="polite">
          {formatMoney(total, { compact: true })}
        </dd>
      </div>
    </dl>
  );
}
