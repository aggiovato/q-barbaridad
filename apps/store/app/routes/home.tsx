import { HowItWorks } from '../components/home/HowItWorks';
import { PromoBanner } from '../components/home/PromoBanner';
import { ShopColumns } from '../components/layout/ShopColumns';
import { CategoryTiles, Shelf, isOffer, offers, popular } from '../features/catalog';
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

export function loader() {
  // Offers have their own shelf, so the popular one shows other products.
  return {
    offers: offers().slice(0, 7),
    popular: popular()
      .filter((product) => !isOffer(product))
      .slice(0, 7),
  };
}

export default function Home({ loaderData }: Route.ComponentProps) {
  return (
    <ShopColumns>
      <PromoBanner />
      <Shelf
        title="Ofertas de la semana"
        products={loaderData.offers}
        action={AddToOrder}
        moreTo="/catalogo?ofertas=1"
      />
      <Shelf
        title="Lo más pedido"
        products={loaderData.popular}
        action={AddToOrder}
        moreTo="/catalogo"
      />
      <CategoryTiles />
      <HowItWorks />
    </ShopColumns>
  );
}
