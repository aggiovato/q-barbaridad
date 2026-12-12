import { Link, useSearchParams } from 'react-router';
import { PackageOpen, PackagePlus } from 'lucide-react';
import { Button, ChipCheckbox, EmptyState, plural, Select } from '@qb/ui/components';
import { IconDisc } from '../../../components/IconDisc';
import { ListSearch } from '../../../components/ListSearch';
import { barActionClass, ScreenBar } from '../../../components/ScreenBar';
import { useCatalogue } from '../hooks/use-catalogue';
import { filterProducts, readFilters, writeFilters } from '../products';
import type { PlaceFilter, ProductFilters, StateFilter } from '../products.types';
import { ProductList } from './ProductList';

export interface ProductsScreenProps {
  /** The owner creates and edits; the assistant reads prices and stock. */
  editable: boolean;
}

const STATES: { value: StateFilter; label: string }[] = [
  { value: 'current', label: 'Activos y pausados' },
  { value: 'active', label: 'Solo activos' },
  { value: 'paused', label: 'Pausados' },
  { value: 'retired', label: 'Retirados' },
  { value: 'all', label: 'Todos' },
];

const PLACES: { value: PlaceFilter; label: string }[] = [
  { value: 'all', label: 'En línea y mostrador' },
  { value: 'online', label: 'En línea' },
  { value: 'counter', label: 'Solo mostrador' },
];

/** «Nuevo producto»; on phones it reads «Nuevo», beside the search. */
const NEW_PRODUCT = (
  <Link to="/productos/nuevo" className={barActionClass('primary')}>
    <PackagePlus aria-hidden="true" className="size-5" />
    <span>
      Nuevo<span className="max-sm:sr-only"> producto</span>
    </span>
  </Link>
);

/**
 * «Productos»: the catalogue with its search and filters (kept in the URL), and the way to add
 * one. The screen bar holds all three, as Vender's holds its search, and stays at the top.
 */
export function ProductsScreen({ editable }: ProductsScreenProps) {
  const catalogue = useCatalogue();
  const [params, setParams] = useSearchParams();
  const filters = readFilters(params);
  const update = (change: Partial<ProductFilters>) =>
    setParams(writeFilters({ ...filters, ...change }), { replace: true });

  const empty = catalogue?.products.length === 0;
  const bar = (
    <ScreenBar
      title="Productos"
      actions={editable && NEW_PRODUCT}
      search={
        empty ? undefined : (
          <ListSearch
            id="product-search"
            label="Buscar productos"
            placeholder="Nombre, código o enlace"
            value={filters.query}
            onChange={(query) => update({ query })}
          />
        )
      }
      below={
        !empty && (
          // On phones the filters scroll sideways in one row; `relative` keeps what they hide
          // for screen readers inside it, so the row never widens the page.
          <div className="relative flex min-w-0 gap-2 [scrollbar-width:none] max-sm:-mx-4 max-sm:w-[calc(100%+2rem)] max-sm:overflow-x-auto max-sm:px-4 sm:flex-wrap [&>*]:shrink-0">
            <ChipCheckbox
              label="Pocas existencias"
              checked={filters.low}
              onChange={(event) => update({ low: event.target.checked })}
            />
            <Select
              name="estado"
              label="Estado"
              hideLabel
              prefix="Estado:"
              options={STATES}
              value={filters.state}
              onChange={(state) => update({ state })}
            />
            <Select
              name="donde"
              label="Dónde se vende"
              hideLabel
              prefix="Dónde:"
              options={PLACES}
              value={filters.place}
              onChange={(place) => update({ place })}
            />
          </div>
        )
      }
    />
  );
  if (!catalogue) return bar;

  if (empty) {
    return (
      <>
        {bar}
        <EmptyState
          level="h2"
          title="Aún no hay productos"
          art={<IconDisc Icon={PackageOpen} />}
          action={editable ? NEW_PRODUCT : undefined}
        >
          {editable
            ? 'Añade el primero: su precio, sus existencias y si se vende también en línea.'
            : 'Cuando el dueño añada productos aparecerán aquí.'}
        </EmptyState>
      </>
    );
  }

  const shown = filterProducts(catalogue.products, filters);
  const onlySearch =
    filters.query !== '' && filters.state === 'current' && filters.place === 'all' && !filters.low;
  const narrowed =
    filters.query !== '' || filters.state !== 'current' || filters.place !== 'all' || filters.low;

  return (
    <>
      {bar}
      <p className="mb-2 text-small text-ink-muted" aria-live="polite">
        {plural(shown.length, 'producto', 'productos')}
        {narrowed && ` de ${catalogue.products.length}`}
      </p>
      {shown.length === 0 ? (
        <EmptyState
          level="h2"
          title="Ningún producto coincide"
          action={
            <Button
              variant="outline"
              onClick={() =>
                onlySearch
                  ? update({ query: '' })
                  : setParams(new URLSearchParams(), { replace: true })
              }
            >
              {onlySearch ? 'Borrar la búsqueda' : 'Quitar filtros'}
            </Button>
          }
        >
          {onlySearch
            ? 'Revisa cómo está escrito o busca por otra palabra.'
            : 'Prueba con otra palabra o quita los filtros.'}
        </EmptyState>
      ) : (
        <ProductList
          products={shown}
          categories={catalogue.categories}
          pending={catalogue.pending}
          refused={catalogue.refused}
          minMarginBp={catalogue.minMarginBp}
          editable={editable}
        />
      )}
    </>
  );
}
