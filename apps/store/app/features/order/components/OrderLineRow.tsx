import { Trash2 } from 'lucide-react';
import { Link } from 'react-router';
import { formatMoney, multiplyCents } from '@qb/domain';
import { ProductArt, Stepper, cn } from '@qb/ui/components';
import { changeLine, removeLine, useOrderNotice, type OrderLine } from '../order-store';

export interface OrderLineRowProps {
  line: OrderLine;
  variant?: 'row' | 'compact';
}

/**
 * One editable line of the basket: `row` on the basket page, `compact` in the side panel. It edits
 * the line by its snapshot, so a product that has left the catalog can still be lowered or
 * removed. A line the customer has just added slides in.
 */
export function OrderLineRow({ line, variant = 'row' }: OrderLineRowProps) {
  const notice = useOrderNotice();
  const fresh = notice?.kind === 'added' && notice.slug === line.slug;
  const lineTotal = formatMoney(multiplyCents(line.price, line.quantity), { compact: true });
  const stepper = (className?: string) => (
    <Stepper
      value={line.quantity}
      onChange={(next) => changeLine(line.slug, next)}
      label={line.name}
      max={line.stock}
      className={className}
    />
  );

  if (variant === 'compact') {
    return (
      <li
        className={cn(
          'grid grid-cols-[3rem_minmax(0,1fr)_auto] gap-x-3 gap-y-2 border-b border-line py-3.5 last:border-0',
          fresh && 'animate-line-in',
        )}
      >
        <span className="grid size-12 place-items-center rounded-[0.625rem] bg-well">
          <ProductArt art={line.art} sizes="40px" shadow="edge" className="size-10" />
        </span>
        <div className="min-w-0">
          <Link
            to={`/producto/${line.slug}`}
            className="block truncate text-small font-semibold text-ink-strong hover:text-accent-text"
          >
            {line.name}
          </Link>
          <p className="truncate text-caption text-ink-muted tabular-nums">
            {line.unit} · {formatMoney(line.price, { compact: true })} c/u
          </p>
        </div>
        <p className="text-small font-bold whitespace-nowrap tabular-nums text-ink-strong">
          {lineTotal}
        </p>
        {stepper('col-start-2 justify-self-start')}
      </li>
    );
  }

  return (
    <li className="grid grid-cols-[4rem_minmax(0,1fr)] gap-x-4 gap-y-3 border-b border-line py-4 last:border-0 sm:grid-cols-[5rem_minmax(0,1fr)_auto_7rem] sm:items-center">
      <span className="row-span-2 grid size-16 place-items-center rounded-card bg-well sm:row-span-1 sm:size-20">
        <ProductArt art={line.art} sizes="64px" className="size-14 sm:size-16" />
      </span>
      <div className="min-w-0">
        <Link
          to={`/producto/${line.slug}`}
          className="font-semibold text-ink-strong hover:text-accent-text"
        >
          {line.name}
        </Link>
        <p className="text-small text-ink-muted tabular-nums">
          {line.unit} · {formatMoney(line.price, { compact: true })} c/u
        </p>
      </div>
      {/* Wraps at 320 px so the line total drops under the controls instead of overflowing. */}
      <div className="flex flex-wrap items-center gap-2">
        {stepper()}
        <button
          type="button"
          onClick={() => removeLine(line.slug)}
          className="grid size-control place-items-center rounded-control text-ink-faint hover:bg-danger-soft hover:text-danger"
          aria-label={`Quitar ${line.name} de la cesta`}
        >
          <Trash2 className="size-5" aria-hidden="true" />
        </button>
        <p className="ml-auto font-bold whitespace-nowrap tabular-nums text-ink-strong sm:hidden">
          {lineTotal}
        </p>
      </div>
      <p className="hidden text-right text-lead font-bold tabular-nums text-ink-strong sm:block">
        {lineTotal}
      </p>
    </li>
  );
}
