import { useId } from 'react';
import { Link } from 'react-router';
import type { Product } from '../data/catalog';
import type { ProductAction } from './ProductCard';
import { ProductGrid } from './ProductGrid';

export interface ShelfProps {
  title: string;
  products: Product[];
  action: ProductAction;
  /** Where «Ver todo» leads. */
  moreTo: string;
}

/** A titled row of products, with a link to see all of them. */
export function Shelf({ title, products, action, moreTo }: ShelfProps) {
  const id = useId();
  return (
    <section aria-labelledby={id}>
      <div className="mb-3 flex items-end justify-between gap-4">
        <h2 id={id} className="text-title font-bold">
          {title}
        </h2>
        <Link to={moreTo} className="text-small font-semibold text-accent-text hover:underline">
          Ver todo<span className="sr-only">: {title}</span>
        </Link>
      </div>
      <ProductGrid products={products} action={action} layout="row" />
    </section>
  );
}
