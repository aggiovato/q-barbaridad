import { ShoppingBasket } from 'lucide-react';
import { Link } from 'react-router';
import { Button, Stepper, buttonClass, cn } from '@qb/ui/components';
import { SHOP } from '../../../lib/shop';
import type { Product } from '../../catalog';
import { bumpBasket, flyToBasket } from '../fly-to-basket';
import { setQuantity, useLineQuantity } from '../order-store';
import { useFocusSwap } from '../use-focus-swap';

export interface BuyBoxProps {
  product: Product;
  variant?: 'panel' | 'bar';
}

/**
 * The product page's add control: a full button first, then the stepper and a way to the basket.
 * `variant="bar"` is the phone's sticky buy bar: same behaviour, sized to share one row.
 */
export function BuyBox({ product, variant = 'panel' }: BuyBoxProps) {
  const quantity = useLineQuantity(product.slug);
  const { ref, expect } = useFocusSwap<HTMLDivElement>(quantity > 0);
  const bar = variant === 'bar';

  if (product.stock === 0) {
    return (
      <p className="rounded-control bg-canvas px-4 py-3 font-semibold text-ink-muted">
        {/* WhatsApp only once the owner gives the number (lib/shop). */}
        Agotado por ahora.{' '}
        {SHOP.whatsapp
          ? 'Pregúntanos por WhatsApp cuándo vuelve.'
          : 'Pregunta en la tienda cuándo vuelve.'}
      </p>
    );
  }
  return (
    <div
      ref={ref}
      className={cn('data-swap:*:animate-swap', bar && (quantity > 0 ? 'w-full' : 'shrink-0'))}
    >
      {quantity === 0 ? (
        <Button
          size={bar ? 'md' : 'lg'}
          data-part="add"
          className={bar ? undefined : 'w-full sm:w-auto'}
          onClick={() => {
            expect('plus');
            setQuantity(product, 1);
            flyToBasket(document.querySelector('[data-hero-art] img'));
          }}
        >
          <ShoppingBasket className="size-5" aria-hidden="true" />
          Añadir a la cesta
        </Button>
      ) : (
        <div className={cn('flex items-center gap-3', !bar && 'flex-wrap')}>
          <Stepper
            value={quantity}
            onChange={(next) => {
              if (next === 0) expect('add');
              if (next > quantity) bumpBasket();
              setQuantity(product, next);
            }}
            label={product.name}
            max={product.stock}
          />
          {!bar && quantity >= product.stock && (
            <p className="text-small font-semibold text-warning">No quedan más unidades</p>
          )}
          <Link
            to="/carrito"
            className={cn(buttonClass('promo', bar ? 'md' : 'lg'), bar && 'flex-1')}
          >
            Ver mi cesta
          </Link>
        </div>
      )}
    </div>
  );
}
