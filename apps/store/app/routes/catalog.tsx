import { data, useNavigate, useNavigation, useSearchParams } from 'react-router';
import { ChipCheckbox, Select, cn } from '@qb/ui/components';
import { Breadcrumbs } from '../components/layout/Breadcrumbs';
import { ShopColumns } from '../components/layout/ShopColumns';
import {
  NoResults,
  ProductGrid,
  Shelf,
  findProducts,
  getCategory,
  popular,
  type Rescue,
  type SortKey,
} from '../features/catalog';
import { AddToOrder } from '../features/order';
import { pageTitle } from '../lib/page-title';
import { plural } from '../lib/plural';
import type { Route } from './+types/catalog';

const SORTS: Array<{ value: SortKey; label: string }> = [
  { value: 'relevancia', label: 'Recomendados' },
  { value: 'precio-asc', label: 'Precio: menor a mayor' },
  { value: 'precio-desc', label: 'Precio: mayor a menor' },
];

const isSort = (value: string | null): value is SortKey => SORTS.some((s) => s.value === value);

export function loader({ params, request }: Route.LoaderArgs) {
  const url = new URL(request.url);
  // The header search sends the category as a query parameter; the path wins when both exist.
  const slug = params.categoria ?? url.searchParams.get('categoria') ?? undefined;
  const category = slug ? getCategory(slug) : undefined;
  if (slug && !category) throw data('Categoría no encontrada', { status: 404 });
  const q = url.searchParams.get('q')?.trim() ?? '';
  const orden = url.searchParams.get('orden');
  const sort = isSort(orden) ? orden : 'relevancia';
  const onlyAvailable = url.searchParams.get('disponibles') === '1';
  const onlyOffers = url.searchParams.get('ofertas') === '1';
  const products = findProducts({ category: category?.slug, q, sort, onlyAvailable, onlyOffers });
  return {
    category: category ?? null,
    q,
    sort,
    onlyAvailable,
    onlyOffers,
    products,
    rescue: products.length ? null : rescueFor(category?.slug, q, onlyAvailable || onlyOffers),
    popular: products.length ? [] : popular().slice(0, 4),
  };
}

/** The way out of an empty result that keeps the most of what was asked: drop the filters, then
 * the category. Null when neither finds anything. */
function rescueFor(category: string | undefined, q: string, filtered: boolean): Rescue | null {
  const search = q ? `?q=${encodeURIComponent(q)}` : '';
  if (filtered) {
    const count = findProducts({ category, q }).length;
    if (count)
      return {
        kind: 'filters',
        to: `/catalogo${category ? `/${category}` : ''}${search}`,
        count,
      };
  }
  if (category && q) {
    const count = findProducts({ q }).length;
    if (count) return { kind: 'category', to: `/catalogo${search}`, count };
  }
  return null;
}

export const meta: Route.MetaFunction = ({ loaderData }) => [
  {
    title: pageTitle(
      loaderData?.onlyOffers ? 'Ofertas de la semana' : (loaderData?.category?.name ?? 'Catálogo'),
    ),
  },
];

export default function Catalog({ loaderData }: Route.ComponentProps) {
  const { category, q, sort, onlyAvailable, onlyOffers, products, rescue } = loaderData;
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const navigation = useNavigation();
  const pending =
    navigation.state === 'loading' && navigation.location.pathname.startsWith('/catalogo');

  // A scoped header search arrives as `?categoria=`; a filter change moves the category into the
  // path (its canonical home) instead of dropping it.
  const update = (key: string, value: string | null) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    next.delete('categoria');
    const path = category ? `/catalogo/${category.slug}` : '/catalogo';
    const search = next.toString();
    navigate(search ? `${path}?${search}` : path, { preventScrollReset: true, replace: true });
  };

  const title = q
    ? `Resultados para «${q}»`
    : onlyOffers
      ? 'Ofertas de la semana'
      : (category?.name ?? 'Todo el catálogo');
  const count = plural(products.length, 'producto', 'productos');

  return (
    <ShopColumns>
      <div className="space-y-5">
        <Breadcrumbs
          items={[
            { label: 'Inicio', to: '/' },
            category || onlyOffers ? { label: 'Catálogo', to: '/catalogo' } : { label: 'Catálogo' },
            ...(onlyOffers && !category ? [{ label: 'Ofertas' }] : []),
            ...(category ? [{ label: category.name }] : []),
          ]}
        />
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-heading font-bold">{title}</h1>
            <p className="mt-1 text-ink-muted" aria-live="polite">
              {q && category ? `${count} en ${category.name}` : count}
            </p>
          </div>
          <form
            method="get"
            onSubmit={(event) => event.preventDefault()}
            className="flex w-full flex-wrap items-center gap-2 sm:w-auto sm:flex-nowrap"
            aria-label="Filtrar y ordenar"
          >
            <ChipCheckbox
              label="Ofertas"
              name="ofertas"
              value="1"
              checked={onlyOffers}
              onChange={(event) => update('ofertas', event.target.checked ? '1' : null)}
            />
            <ChipCheckbox
              label="Disponibles"
              name="disponibles"
              value="1"
              checked={onlyAvailable}
              onChange={(event) => update('disponibles', event.target.checked ? '1' : null)}
            />
            <Select
              name="orden"
              label="Ordenar"
              hideLabel
              prefix="Orden:"
              options={SORTS}
              value={sort}
              onChange={(value) => update('orden', value === 'relevancia' ? null : value)}
              className="ml-auto w-full min-w-[15.5rem] sm:ml-0 sm:w-auto"
            />
          </form>
        </div>
      </div>
      {products.length > 0 ? (
        <section
          aria-labelledby="results"
          aria-busy={pending}
          className={cn('transition-opacity duration-150', pending && 'opacity-55')}
        >
          <h2 id="results" className="sr-only">
            Productos
          </h2>
          <ProductGrid products={products} action={AddToOrder} />
        </section>
      ) : (
        <>
          <NoResults q={q} scope={category?.name} rescue={rescue} />
          <Shelf
            title="Lo más pedido"
            products={loaderData.popular}
            action={AddToOrder}
            moreTo="/catalogo"
          />
        </>
      )}
    </ShopColumns>
  );
}
