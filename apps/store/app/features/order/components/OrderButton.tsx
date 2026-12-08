import { ShoppingBasket } from 'lucide-react';
import { Link } from 'react-router';
import { formatMoney } from '@qb/domain';
import { cn } from '@qb/ui/components';
import { plural } from '../../../lib/plural';
import { useOrderSummary } from '../order-store';

export interface OrderButtonProps {
  className?: string;
}

/** The header's orange order button: item count and running total, links to the cart. */
export function OrderButton({ className }: OrderButtonProps) {
  const { items, total } = useOrderSummary();
  return (
    <Link
      to="/carrito"
      className={cn(
        'inline-flex h-control shrink-0 items-center gap-2 rounded-control bg-promo px-3 whitespace-nowrap font-bold text-on-promo transition-colors hover:bg-promo-hover sm:px-4',
        className,
      )}
      aria-label={`Mi cesta: ${plural(items, 'artículo', 'artículos')}, ${formatMoney(total, { compact: true })}`}
    >
      <ShoppingBasket className="size-5 shrink-0" aria-hidden="true" />
      <span className="hidden xl:inline">Mi cesta</span>
      <span
        data-basket-target="header"
        className="grid h-6 min-w-6 place-items-center rounded-full bg-surface px-1.5 text-small text-promo-text tabular-nums"
      >
        {items}
      </span>
      {items > 0 && (
        <span className="hidden tabular-nums sm:inline xl:ml-auto">
          {formatMoney(total, { compact: true })}
        </span>
      )}
    </Link>
  );
}
