import type { Cents } from '@qb/domain';
import { cn } from '@qb/ui/components';
import { formatPrice } from '../../../lib/money';

export interface PriceProps {
  price: Cents;
  /** The price before the offer, struck beside the current one. */
  listPrice?: Cents;
  size?: 'md' | 'lg';
  className?: string;
}

/**
 * Current price, with the struck list price beside it on offers. On a narrow card the list price
 * wraps under the price rather than being cut; cards in a row still align (grid stretch).
 */
export function Price({ price, listPrice, size = 'md', className }: PriceProps) {
  return (
    <p className={cn('flex flex-wrap items-baseline gap-x-2', className)}>
      <span
        className={cn(
          'font-bold whitespace-nowrap tabular-nums text-ink-strong',
          size === 'lg' ? 'text-[2rem] leading-none' : 'text-lead',
        )}
      >
        {formatPrice(price)}
      </span>
      {listPrice && (
        <span className="text-small whitespace-nowrap text-ink-faint tabular-nums line-through">
          <span className="sr-only">Antes </span>
          {formatPrice(listPrice)}
        </span>
      )}
    </p>
  );
}
