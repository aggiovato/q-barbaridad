import { Link } from 'react-router';
import { buttonClass, EmptyState } from '@qb/ui/components';

export interface EmptyBasketProps {
  /** `h1` where it is the whole page (reserve), `h2` under the page's own heading (basket). */
  level?: 'h1' | 'h2';
  className?: string;
}

/** A page with an empty basket (the basket, reserve): the empty basket, and back to the catalog. */
export function EmptyBasket({ level = 'h1', className }: EmptyBasketProps) {
  return (
    <EmptyState
      level={level}
      title="Tu cesta está vacía"
      action={
        <Link to="/catalogo" className={buttonClass('primary', 'lg')}>
          Ir al catálogo
        </Link>
      }
      className={className}
      art={
        <img
          src="/art/empty-basket-384.webp"
          width={384}
          height={384}
          alt=""
          decoding="async"
          className="mx-auto size-32"
        />
      }
    >
      Añade productos desde el catálogo y resérvalos aquí.
    </EmptyState>
  );
}
