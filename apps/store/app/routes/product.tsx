import { ViewTransition } from 'react';
import { Store } from 'lucide-react';
import { data, Link } from 'react-router';
import { Badge, OfferTag, buttonClass, cn, panelClass } from '@qb/ui/components';
import { seoDescription, seoTitle, subtractCents } from '@qb/domain';
import { Breadcrumbs } from '../components/layout/Breadcrumbs';
import { ShopColumns } from '../components/layout/ShopColumns';
import {
  Price,
  ProductPicture,
  Shelf,
  getCategory,
  offerPercent,
  related,
  type Product,
} from '../features/catalog';
import { loadCatalog, loadProductPage } from '../features/catalog/index.server';
import { AddToOrder, BuyBox, ProductBuyBar, StockBadge } from '../features/order';
import { pageTitle } from '../lib/page-title';
import { SHOP_NAME } from '../lib/shop';
import type { Route } from './+types/product';
import { formatPrice } from '../lib/money';

export async function loader({ params, request, context }: Route.LoaderArgs) {
  const [page, catalog] = await Promise.all([
    loadProductPage(context, params.slug),
    loadCatalog(context),
  ]);
  if (!page) throw data('Producto no encontrado', { status: 404 });
  const { product, onSale } = page;
  return {
    product,
    onSale,
    category: getCategory(catalog, product.category) ?? null,
    related: related(catalog, product),
    url: new URL(`/producto/${product.slug}`, request.url).href,
    image: new URL(`/art/${product.art}-512.webp`, request.url).href,
  };
}

/** schema.org's word for where a product stands, for search results. */
function availability(product: Product, onSale: boolean) {
  if (!onSale) return 'https://schema.org/Discontinued';
  return product.stock > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock';
}

/**
 * Title and description written from the product (`@qb/domain`'s rule, as the ERP previews them)
 * and its structured data; a product no longer on sale keeps its page but leaves the index.
 */
export const meta: Route.MetaFunction = ({ loaderData }) => {
  if (!loaderData) return [{ title: pageTitle('Producto') }];
  const { product, onSale, url, image } = loaderData;
  const description = seoDescription({
    name: product.name,
    description: product.description,
    price: product.price,
    shopName: SHOP_NAME,
  });
  return [
    { title: seoTitle({ name: product.name, shopName: SHOP_NAME }) },
    { name: 'description', content: description },
    ...(onSale ? [] : [{ name: 'robots', content: 'noindex' }]),
    {
      'script:ld+json': {
        '@context': 'https://schema.org',
        '@type': 'Product',
        name: product.name,
        description,
        image,
        url,
        offers: {
          '@type': 'Offer',
          price: (product.price / 100).toFixed(2),
          priceCurrency: 'CUP',
          availability: availability(product, onSale),
          url,
        },
      },
    },
  ];
};

export default function ProductPage({ loaderData }: Route.ComponentProps) {
  const { product, onSale, category, related: others } = loaderData;
  const percent = onSale ? offerPercent(product) : null;
  const soldOut = !onSale || product.stock === 0;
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
            <ProductPicture
              product={product}
              priority
              sizes="(min-width: 768px) 400px, 60vw"
              dim={soldOut}
              artClassName="h-[80%] w-auto"
            />
          </ViewTransition>
          {percent !== null && (
            <OfferTag percent={percent} size="lg" className="animate-stamp absolute top-3 left-3" />
          )}
          {!product.photo && (
            <p className="absolute right-4 bottom-3 text-caption text-ink-muted">
              Imagen ilustrativa
            </p>
          )}
        </div>
        <div className={cn(panelClass('lg'), 'flex flex-col gap-5')}>
          <div>
            {category && (
              <p className="text-small font-semibold text-accent-text">{category.name}</p>
            )}
            <h1 className="mt-1 text-heading font-bold">{product.name}</h1>
            {product.unit && <p className="mt-1 text-lead text-ink-muted">{product.unit}</p>}
          </div>
          {onSale ? (
            <>
              <div>
                <Price price={product.price} listPrice={product.listPrice} size="lg" />
                {product.listPrice && (
                  <p className="mt-2.5 inline-flex rounded-full bg-promo-soft px-3 py-1 font-semibold text-promo-text">
                    Ahorras {formatPrice(subtractCents(product.listPrice, product.price))}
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
            </>
          ) : (
            // A link shared before the shop stopped selling it still lands somewhere useful.
            <div className="grid gap-3">
              <p>
                <Badge>Ya no está disponible</Badge>
              </p>
              <p className="text-ink">
                La tienda ya no lo vende en línea.{' '}
                {others.length > 0
                  ? `Aquí tienes más de ${category?.name ?? 'la tienda'}.`
                  : 'Mira lo que hay ahora en el catálogo.'}
              </p>
              <Link
                to={category ? `/catalogo/${category.slug}` : '/catalogo'}
                className={cn(buttonClass('primary'), 'justify-self-start')}
              >
                {category ? `Ver ${category.name}` : 'Ver el catálogo'}
              </Link>
            </div>
          )}
          <p className="text-ink">{product.description}</p>
          {onSale && (
            <div className="flex gap-3 rounded-card bg-accent-soft p-4 text-small text-ink">
              <Store className="size-5 shrink-0 text-accent-text" aria-hidden="true" />
              <p>
                <strong className="text-ink-strong">Recoge en la tienda.</strong> Reserva tu cesta,
                recibe un número de pedido y paga al recoger, en CUP.
              </p>
            </div>
          )}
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
      {onSale && <ProductBuyBar product={product} />}
    </ShopColumns>
  );
}
