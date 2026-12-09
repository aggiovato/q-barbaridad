import { Link, useLocation } from 'react-router';
import { buttonClass, cn } from '@qb/ui/components';
import { countItems } from '../../../lib/plural';
import { useOrderSummary } from '../order-store';
import { BottomBar } from './BottomBar';
import { formatPrice } from '../../../lib/money';

/**
 * Sticky basket bar on narrow screens while the basket has items. On the basket page it becomes
 * the way to reserve (the summary's button sits below the lines there); on reserve it is hidden;
 * on a phone product page the product's own buy bar takes its place.
 */
export function MobileOrderBar() {
  const { items, total } = useOrderSummary();
  const { pathname } = useLocation();
  if (items === 0 || pathname === '/reservar') return null;
  const onBasket = pathname === '/carrito';
  return (
    <BottomBar
      className={cn(
        'max-md:[body:has([data-buy-bar])_&]:hidden',
        onBasket ? 'lg:hidden' : 'xl:hidden',
      )}
    >
      <div className="mx-auto flex max-w-3xl items-center justify-between gap-3">
        <div aria-live="polite" data-basket-target="bar">
          <p className="text-small text-ink-muted tabular-nums">{countItems(items)}</p>
          <p className="text-title font-bold tabular-nums text-ink-strong">{formatPrice(total)}</p>
        </div>
        {onBasket ? (
          <Link to="/reservar" className={buttonClass('primary')}>
            Reservar pedido
          </Link>
        ) : (
          <Link to="/carrito" className={buttonClass('promo')}>
            Ver mi cesta
          </Link>
        )}
      </div>
    </BottomBar>
  );
}
