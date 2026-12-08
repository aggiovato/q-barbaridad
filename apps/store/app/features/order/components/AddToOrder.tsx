import { Plus } from 'lucide-react';
import { Stepper } from '@qb/ui/components';
import type { Product } from '../../catalog';
import { bumpBasket, flyToBasket } from '../fly-to-basket';
import { setQuantity, useLineQuantity } from '../order-store';
import { useFocusSwap } from '../use-focus-swap';

export interface AddToOrderProps {
  product: Product;
}

/**
 * A card's add control, always one full-width row of 44 px: «Añadir» until the product is in the
 * order, then the stepper in exactly the same box, so the card never changes size. Focus follows
 * the swap («Añadir» → the stepper's «+», back to «Añadir» at zero). Sold-out products keep the
 * row as a note to hold the grid's rhythm. Adding throws the product's art into the basket.
 */
export function AddToOrder({ product }: AddToOrderProps) {
  const quantity = useLineQuantity(product.slug);
  const { ref, expect } = useFocusSwap<HTMLDivElement>(quantity > 0);

  if (product.stock === 0) {
    return (
      <p className="grid h-control place-items-center rounded-control bg-canvas text-small font-semibold text-ink-muted">
        Agotado
      </p>
    );
  }
  return (
    <div ref={ref} className="data-swap:*:animate-swap">
      {quantity === 0 ? (
        <button
          type="button"
          data-part="add"
          onClick={() => {
            expect('plus');
            setQuantity(product, 1);
            flyToBasket(ref.current?.closest('article')?.querySelector('img'));
          }}
          aria-label={`Añadir ${product.name} a la cesta`}
          className="flex h-control w-full items-center justify-center gap-1.5 rounded-control bg-accent-soft font-semibold text-accent-text transition-[background-color,color] duration-150 hover:bg-accent hover:text-on-accent"
        >
          <Plus className="size-5" strokeWidth={2.5} aria-hidden="true" />
          Añadir
        </button>
      ) : (
        <Stepper
          value={quantity}
          onChange={(next) => {
            if (next === 0) expect('add');
            if (next > quantity) bumpBasket();
            setQuantity(product, next);
          }}
          label={product.name}
          max={product.stock}
          stretch
        />
      )}
    </div>
  );
}
