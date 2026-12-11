import { Link, useSearchParams } from 'react-router';
import { PackagePlus, Search } from 'lucide-react';
import {
  Button,
  buttonClass,
  ChipCheckbox,
  EmptyState,
  plural,
  SearchField,
  Select,
} from '@qb/ui/components';
import { Notice } from '../../../components/Notice';
import { PageHeader } from '../../../components/PageHeader';
import { useSearchShortcut } from '../../../lib/use-search-shortcut';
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

/** On phones it reads «Nuevo», beside the title; its name is always the whole action. */
const NEW_PRODUCT = (
  <Link to="/productos/nuevo" className={buttonClass('primary')}>
    <PackagePlus aria-hidden="true" className="size-5" />
    Nuevo<span className="max-sm:sr-only"> producto</span>
  </Link>
);

/** «Productos»: the catalogue with its search and filters, and the way to add one. */
export function ProductsScreen({ editable }: ProductsScreenProps) {
  const catalogue = useCatalogue();
  const [params, setParams] = useSearchParams();
  const field = useSearchShortcut();
  const filters = readFilters(params);
  const update = (change: Partial<ProductFilters>) =>
    setParams(writeFilters({ ...filters, ...change }), { replace: true });

  const header = (
    <PageHeader title="Productos" aside={editable ? NEW_PRODUCT : undefined}>
      {/* The line is for wider screens; on phones the list starts higher without it. */}
      <span className="max-sm:sr-only">
        {editable
          ? 'Lo que vendes en el mostrador y en línea, con su margen y lo que queda.'
          : 'Precios y existencias de lo que se vende.'}
      </span>
    </PageHeader>
  );
  if (!catalogue) return header;

  const shown = filterProducts(catalogue.products, filters);
  const filtered =
    filters.query !== '' || filters.state !== 'current' || filters.place !== 'all' || filters.low;

  return (
    <>
      {header}
      {catalogue.products.length === 0 ? (
        <EmptyState
          level="h2"
          title="Aún no hay productos"
          action={editable ? NEW_PRODUCT : undefined}
        >
          {editable
            ? 'Añade el primero: su precio, sus existencias y si se vende también en línea.'
            : 'Cuando el dueño añada productos aparecerán aquí.'}
        </EmptyState>
      ) : (
        <>
          <search className="mb-3 flex flex-wrap items-center gap-3">
            <SearchField
              id="product-search"
              ref={field}
              label="Buscar productos"
              placeholder="Nombre, código o enlace"
              aria-keyshortcuts="/"
              className="min-w-0 basis-full md:basis-auto md:flex-1"
              before={
                <Search
                  aria-hidden="true"
                  className="ml-3 size-5 shrink-0 self-center text-ink-muted"
                />
              }
              value={filters.query}
              onChange={(event) => update({ query: event.target.value })}
              onClear={() => update({ query: '' })}
            />
            {/* On phones the filters scroll sideways in one row, the most used first. */}
            <div className="flex min-w-0 gap-2 [scrollbar-width:none] max-sm:-mx-4 max-sm:w-[calc(100%+2rem)] max-sm:overflow-x-auto max-sm:px-4 sm:flex-wrap sm:gap-3 [&>*]:shrink-0">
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
                onChange={(state) => update({ state: state as StateFilter })}
              />
              <Select
                name="donde"
                label="Dónde se vende"
                hideLabel
                prefix="Dónde:"
                options={PLACES}
                value={filters.place}
                onChange={(place) => update({ place: place as PlaceFilter })}
              />
            </div>
          </search>

          <p className="mb-2 text-small text-ink-muted" aria-live="polite">
            {plural(shown.length, 'producto', 'productos')}
            {filtered && ` de ${catalogue.products.length}`}
          </p>

          {shown.length === 0 ? (
            <EmptyState
              level="h2"
              title="Ningún producto coincide"
              action={
                <Button
                  variant="outline"
                  onClick={() => setParams(new URLSearchParams(), { replace: true })}
                >
                  Quitar filtros
                </Button>
              }
            >
              Prueba con otra palabra o quita los filtros.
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
      )}
      <Notice />
    </>
  );
}
