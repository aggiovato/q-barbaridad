import { multiplyCents } from '@qb/domain';
import type { OrderLine } from '../order-store';
import { LineArt } from './LineArt';
import { formatPrice } from '../../../lib/money';

export interface LineSummaryProps {
  line: OrderLine;
}

/** A read-only order line (reserving, the order number page): art, name, quantity × price, amount. */
export function LineSummary({ line }: LineSummaryProps) {
  return (
    <li className="flex items-center gap-3 border-b border-line py-3 last:border-0">
      <LineArt art={line.art} />
      <span className="min-w-0 flex-1">
        <span className="block truncate font-semibold text-ink-strong">{line.name}</span>
        <span className="text-small text-ink-muted tabular-nums">
          {line.quantity} × {formatPrice(line.price)}
        </span>
      </span>
      <span className="font-bold tabular-nums">
        {formatPrice(multiplyCents(line.price, line.quantity))}
      </span>
    </li>
  );
}
