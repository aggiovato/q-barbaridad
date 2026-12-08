import { ViewTransition, type ComponentType } from 'react';
import { Link } from 'react-router';
import { OfferTag, ProductArt, cn } from '@qb/ui/components';
import { LOW_STOCK, offerPercent, type Product } from '../data/catalog';
import { Price } from './Price';

/** Warms the product page's large art with the route prefetch, so the morph lands painted. */
const warmed = new Set<string>();
function warmArt(art: string) {
  if (warmed.has(art)) return;
  warmed.add(art);
  new Image().src = `/art/${art}-512.webp`;
}

/** What a card offers to do with its product (the order feature's add control). */
export type ProductAction = ComponentType<{ product: Product }>;

export interface ProductCardProps {
  product: Product;
  action: ProductAction;
}

/**
 * A product in a grid. Fixed rows keep every card in a row the same height whatever its state:
 * art, two lines of name, unit/stock, price (struck list price beside it), the add control.
 * The whole card is clickable through the name link's stretched hit area; the add control sits
 * above it. The art carries a view-transition name (`art-<slug>`) so it morphs into the product page;
 * a page must not show the same product twice.
 * The link prefetches the product page on intent (hover, focus or touch). `action` fills the
 * last row, the same height in every card.
 */
export function ProductCard({ product, action: Action }: ProductCardProps) {
  const percent = offerPercent(product);
  const soldOut = product.stock === 0;
  const low = !soldOut && product.stock <= LOW_STOCK;
  return (
    <article className="group relative flex h-full flex-col rounded-card bg-surface p-2.5 shadow-card transition-shadow duration-200 hover:shadow-pop has-[a:focus-visible]:focus-ring">
      <div className="@container relative grid aspect-[4/3] place-items-center overflow-hidden rounded-[0.625rem] bg-well">
        <ViewTransition name={`art-${product.slug}`} share="art-morph" default="none">
          <ProductArt
            art={product.art}
            className={cn(
              'absolute inset-0 m-auto h-[86%] w-auto transition-transform duration-300 ease-out motion-safe:group-hover:scale-105',
              soldOut && 'opacity-45 grayscale',
            )}
          />
        </ViewTransition>
        {percent !== null && (
          <OfferTag
            percent={percent}
            className="absolute top-0.5 left-0.5 @[11rem]:top-1 @[11rem]:left-1"
          />
        )}
      </div>
      <div className="flex flex-1 flex-col gap-0.5 px-1 pt-2.5">
        <h3 className="line-clamp-2 text-body leading-6 font-semibold">
          <Link
            to={`/producto/${product.slug}`}
            prefetch="intent"
            onPointerEnter={() => warmArt(product.art)}
            onFocus={() => warmArt(product.art)}
            className="after:absolute after:inset-0 after:rounded-card hover:text-accent-text focus-visible:outline-none focus-visible:shadow-none"
          >
            {product.name}
          </Link>
        </h3>
        <p className="truncate text-small text-ink-muted">
          {product.unit}
          {low && <span className="font-semibold text-warning"> · Quedan {product.stock}</span>}
        </p>
        <Price price={product.price} listPrice={product.listPrice} className="mt-auto pt-2" />
      </div>
      <div className="relative z-10 mt-2.5">
        <Action product={product} />
      </div>
    </article>
  );
}
