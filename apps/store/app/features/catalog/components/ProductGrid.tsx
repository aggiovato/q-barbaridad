import { cn } from '@qb/ui/components';
import type { Product } from '../data/catalog';
import { ProductCard, type ProductAction } from './ProductCard';

/**
 * From the fourth card on, the container width at which a one-row shelf shows each card again
 * (below `@xl` the shelf scrolls sideways and shows them all).
 */
const ONE_ROW = [
  '',
  '',
  '',
  '@xl:hidden @3xl:block',
  '@xl:hidden @5xl:block',
  '@xl:hidden @7xl:block',
  '@xl:hidden @[96rem]:block',
];

export interface ProductGridProps {
  products: Product[];
  action: ProductAction;
  /** `row`: one row (home shelves), sideways on phones; `grid`: every product. */
  layout?: 'grid' | 'row';
}

/**
 * Product grid driven by its own width (container queries): 2 columns on phones up to 7 on wide
 * desktops. `layout="row"` (shelves) is a sideways scroller on phones, every card a snap point with
 * the next one peeking; from `@xl` it shows only as many as fit in the first row, so a shelf never
 * ends in a half-empty second row.
 */
export function ProductGrid({ products, action, layout = 'grid' }: ProductGridProps) {
  const oneRow = layout === 'row';
  const shown = oneRow ? products.slice(0, ONE_ROW.length) : products;
  return (
    <div className="@container">
      <ul
        className={cn(
          'gap-3 @xl:grid @xl:grid-cols-3 @3xl:grid-cols-4 @5xl:grid-cols-5 @7xl:grid-cols-6 @[96rem]:grid-cols-7',
          oneRow
            ? 'scroller -mx-4 flex snap-x snap-mandatory scroll-px-4 px-4 pb-2 @xl:mx-0 @xl:px-0 @xl:pb-0'
            : 'grid grid-cols-2',
        )}
      >
        {shown.map((product, index) => (
          <li
            key={product.slug}
            className={cn(
              oneRow && 'w-[44%] shrink-0 snap-start @xl:w-auto',
              oneRow && ONE_ROW[index],
            )}
          >
            <ProductCard product={product} action={action} />
          </li>
        ))}
      </ul>
    </div>
  );
}
