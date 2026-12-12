import { useId, useState, type ReactNode } from 'react';
import { PackageOpen, SearchX } from 'lucide-react';
import { Button, EmptyState, plural } from '@qb/ui/components';
import { IconDisc } from '../../../components/IconDisc';
import { ListSearch } from '../../../components/ListSearch';
import { ScreenBar } from '../../../components/ScreenBar';
import type { ProductRow } from '../../../db/db.types';
import { useProductSearch } from '../hooks/use-product-search';
import { useTopSellers } from '../hooks/use-top-sellers';
import { ProductTile } from './ProductTile';

export interface ProductPickerProps {
  /** Quantity of each product already on the sale, by id (thousandths). */
  inTicket: ReadonlyMap<string, number>;
  onPick: (product: ProductRow) => void;
  /** The screen's name: the bar's heading, for screen readers and the tab. */
  title: string;
  /** Beside the search, in the screen bar: a compact link (today's sales). */
  actions?: ReactNode;
}

/**
 * Finding what the customer asks for: the search first, and under it the best sellers to tap
 * without typing, or what the search finds. The search stays at the top of the screen while the
 * tiles scroll under it. Enter adds what the search points at (a single result, or the product
 * whose code was typed: a barcode reader types the code and Enter), and «/» brings the focus to
 * the search from anywhere on the screen. Tiles reflow with the column (container queries); each
 * row is as tall as its tallest tile.
 */
export function ProductPicker({ inTicket, onPick, title, actions }: ProductPickerProps) {
  const id = useId();
  const [query, setQuery] = useState('');
  const searching = query.trim().length > 0;
  const top = useTopSellers();
  const found = useProductSearch(query);

  const submit = () => {
    const code = query.trim().toLowerCase();
    const results = found?.products ?? [];
    const match =
      results.find((product) => product.sku?.toLowerCase() === code || product.slug === code) ??
      (results.length === 1 ? results[0] : undefined);
    if (!match) return;
    onPick(match);
    setQuery('');
  };

  const products = searching ? found?.products : top?.products;
  const heading = searching
    ? found
      ? found.total > found.products.length
        ? `${found.products.length} de ${found.total} productos: afina la búsqueda`
        : plural(found.total, 'producto', 'productos')
      : 'Buscando…'
    : 'Más vendidos';

  return (
    <section aria-labelledby={id} className="@container min-w-0">
      <ScreenBar
        title={title}
        actions={actions}
        search={
          <form
            role="search"
            className="flex min-w-0 flex-1"
            onSubmit={(event) => {
              event.preventDefault();
              submit();
            }}
          >
            <ListSearch
              id="sell-search"
              label="Buscar producto"
              placeholder="Nombre o código"
              value={query}
              onChange={setQuery}
            />
          </form>
        }
      />
      <h2 id={id} aria-live="polite" className="mb-3 text-small font-semibold text-ink-muted">
        {heading}
      </h2>
      {top?.catalogue === 0 ? (
        <EmptyState
          level="h2"
          title="Aún no hay productos en este dispositivo"
          art={<IconDisc Icon={PackageOpen} />}
        >
          Se descargan al sincronizar. Comprueba la conexión en «Más».
        </EmptyState>
      ) : searching && found?.total === 0 ? (
        <EmptyState
          level="h2"
          title={`Nada con «${query.trim()}»`}
          art={<IconDisc Icon={SearchX} />}
          action={
            <Button variant="outline" onClick={() => setQuery('')}>
              Borrar la búsqueda
            </Button>
          }
        >
          Revisa cómo está escrito o busca por otra palabra del nombre.
        </EmptyState>
      ) : (
        <ul className="grid grid-cols-2 gap-3 @lg:grid-cols-3 @3xl:grid-cols-4">
          {products?.map((product) => (
            <li key={product.id}>
              <ProductTile product={product} inTicket={inTicket.get(product.id)} onPick={onPick} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
