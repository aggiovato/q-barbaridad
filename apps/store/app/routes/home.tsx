import { HowItWorks } from '../components/home/HowItWorks';
import { PromoBanner } from '../components/home/PromoBanner';
import { ShopColumns } from '../components/layout/ShopColumns';
import {
  CategoryTiles,
  Shelf,
  isOffer,
  offers,
  popular,
  shopLead,
  type Product,
} from '../features/catalog';
import { loadCatalog } from '../features/catalog/index.server';
import { AddToOrder } from '../features/order';
import type { Route } from './+types/home';

export const meta: Route.MetaFunction = () => [
  { title: 'Q’Barbaridad · De todo, cerca de ti' },
  {
    name: 'description',
    content:
      'Alimentos, hogar y papelería. Reserva desde el móvil y recoge en la tienda con tu número de pedido.',
  },
];

export async function loader({ context }: Route.LoaderArgs) {
  const catalog = await loadCatalog(context);
  // Offers have their own shelf, so the second one shows other products: the best sellers, or,
  // until the shop has sold enough to rank them, what is on the shelf.
  const plain = (products: Product[]) => products.filter((product) => !isOffer(product));
  const best = popular(catalog);
  const ranked = plain(best);
  const onOffer = offers(catalog);
  return {
    offers: onOffer.slice(0, 7),
    lead: shopLead(catalog),
    second: ranked.length
      ? { title: 'Lo más pedido', products: ranked.slice(0, 7), ranked: true }
      : {
          ranked: false,
          title: 'Del catálogo',
          products: plain(catalog.products.filter((product) => product.stock > 0)).slice(0, 7),
        },
  };
}

export default function Home({ loaderData }: Route.ComponentProps) {
  return (
    <ShopColumns>
      <PromoBanner lead={loaderData.lead} />
      {loaderData.offers.length > 0 && (
        <Shelf
          title="Ofertas de la semana"
          products={loaderData.offers}
          action={AddToOrder}
          moreTo="/catalogo?ofertas=1"
        />
      )}
      <Shelf
        title={loaderData.second.title}
        products={loaderData.second.products}
        action={AddToOrder}
        moreTo={loaderData.second.ranked ? '/catalogo?orden=vendidos' : '/catalogo'}
      />
      <CategoryTiles />
      <HowItWorks />
    </ShopColumns>
  );
}
