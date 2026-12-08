import { formatMoney, multiplyCents } from '@qb/domain';
import { ProductArt } from '@qb/ui/components';
import type { OrderLine } from '../order-store';

export interface LineSummaryProps {
  line: OrderLine;
}

/** A read-only order line (reserving, the order number page): art, name, quantity × price, amount. */
export function LineSummary({ line }: LineSummaryProps) {
  return (
    <li className="flex items-center gap-3 border-b border-line py-3 last:border-0">
      <span className="grid size-12 shrink-0 place-items-center rounded-[0.625rem] bg-well">
        <ProductArt art={line.art} sizes="40px" shadow="edge" className="size-10" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate font-semibold text-ink-strong">{line.name}</span>
        <span className="text-small text-ink-muted tabular-nums">
          {line.quantity} × {formatMoney(line.price, { compact: true })}
        </span>
      </span>
      <span className="font-bold tabular-nums">
        {formatMoney(multiplyCents(line.price, line.quantity), { compact: true })}
      </span>
    </li>
  );
}
