import { ViewTransition } from 'react';
import { Store } from 'lucide-react';
import { data } from 'react-router';
import { OfferTag, ProductArt, cn, panelClass } from '@qb/ui/components';
import { formatMoney, subtractCents } from '@qb/domain';
import { Breadcrumbs } from '../components/layout/Breadcrumbs';
import { ShopColumns } from '../components/layout/ShopColumns';
import { Price, Shelf, getCategory, getProduct, offerPercent, related } from '../features/catalog';
import { AddToOrder, BuyBox, ProductBuyBar, StockBadge } from '../features/order';
import { pageTitle } from '../lib/page-title';
import type { Route } from './+types/product';

export function loader({ params }: Route.LoaderArgs) {
  const product = getProduct(params.slug);
  if (!product) throw data('Producto no encontrado', { status: 404 });
  return { product, category: getCategory(product.category) ?? null, related: related(product) };
}

export const meta: Route.MetaFunction = ({ loaderData }) => {
  if (!loaderData) return [{ title: pageTitle('Producto') }];
  const { product } = loaderData;
  return [
    { title: pageTitle(`${product.name} ${product.unit}`) },
    { name: 'description', content: product.description },
  ];
};

export default function ProductPage({ loaderData }: Route.ComponentProps) {
  const { product, category, related: others } = loaderData;
  const percent = offerPercent(product);
  const soldOut = product.stock === 0;
  return (
    <ShopColumns>
      <Breadcrumbs
        items={[
          { label: 'Inicio', to: '/' },
          ...(category ? [{ label: category.name, to: `/catalogo/${category.slug}` }] : []),
          { label: product.name },
        ]}
      />
      <article className="grid items-start gap-6 @container md:grid-cols-2">
        {/* Short on phones so the name and price are in the first screen. */}
        <div
          data-hero-art
          className="relative grid aspect-[16/10] place-items-center rounded-panel border-[0.625rem] border-surface bg-well shadow-card md:aspect-[5/4]"
        >
          <ViewTransition name={`art-${product.slug}`} share="art-morph" default="none">
            <ProductArt
              art={product.art}
              priority
              sizes="(min-width: 768px) 400px, 60vw"
              className={cn('h-[80%] w-auto', soldOut && 'opacity-45 grayscale')}
            />
          </ViewTransition>
          {percent !== null && (
            <OfferTag percent={percent} size="lg" className="animate-stamp absolute top-3 left-3" />
          )}
          <p className="absolute right-4 bottom-3 text-caption text-ink-muted">
            Imagen ilustrativa
          </p>
        </div>
        <div className={cn(panelClass('lg'), 'flex flex-col gap-5')}>
          <div>
            {category && (
              <p className="text-small font-semibold text-accent-text">{category.name}</p>
            )}
            <h1 className="mt-1 text-heading font-bold">{product.name}</h1>
            <p className="mt-1 text-lead text-ink-muted">{product.unit}</p>
          </div>
          <div>
            <Price price={product.price} listPrice={product.listPrice} size="lg" />
            {product.listPrice && (
              <p className="mt-2.5 inline-flex rounded-full bg-promo-soft px-3 py-1 font-semibold text-promo-text">
                Ahorras{' '}
                {formatMoney(subtractCents(product.listPrice, product.price), { compact: true })}
              </p>
            )}
          </div>
          <p>
            <StockBadge product={product} />
          </p>
          {/* On phones the sticky buy bar carries this control (sold-out products have none). */}
          <div className={soldOut ? undefined : 'max-md:hidden'}>
            <BuyBox product={product} />
          </div>
          <p className="text-ink">{product.description}</p>
          <div className="flex gap-3 rounded-card bg-accent-soft p-4 text-small text-ink">
            <Store className="size-5 shrink-0 text-accent-text" aria-hidden="true" />
            <p>
              <strong className="text-ink-strong">Recoge en la tienda.</strong> Reserva tu cesta,
              recibe un número de pedido y paga al recoger, en CUP.
            </p>
          </div>
        </div>
      </article>
      {others.length > 0 && (
        <div className="pt-4">
          <Shelf
            title={`Más en ${category?.name ?? 'el catálogo'}`}
            products={others}
            action={AddToOrder}
            moreTo={category ? `/catalogo/${category.slug}` : '/catalogo'}
          />
        </div>
      )}
      <ProductBuyBar product={product} />
    </ShopColumns>
  );
}
