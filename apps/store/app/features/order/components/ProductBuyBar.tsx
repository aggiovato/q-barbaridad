import { formatMoney } from '@qb/domain';
import type { Product } from '../../catalog';
import { useLineQuantity } from '../order-store';
import { BottomBar } from './BottomBar';
import { BuyBox } from './BuyBox';

export interface ProductBuyBarProps {
  product: Product;
}

/**
 * The product page's sticky buy row on phones: price and the add control always under the thumb,
 * whatever the scroll. It stands in for the basket bar there (see MobileOrderBar), and sold-out
 * products have none.
 */
export function ProductBuyBar({ product }: ProductBuyBarProps) {
  const inBasket = useLineQuantity(product.slug) > 0;
  if (product.stock === 0) return null;
  return (
    <BottomBar data-buy-bar className="md:hidden">
      <div className="flex items-center justify-between gap-3">
        {!inBasket && (
          <p className="min-w-0">
            <span className="block truncate text-small text-ink-muted">{product.name}</span>
            <span className="block text-title font-bold whitespace-nowrap text-ink-strong tabular-nums">
              {formatMoney(product.price, { compact: true })}
            </span>
          </p>
        )}
        <BuyBox product={product} variant="bar" />
      </div>
    </BottomBar>
  );
}
