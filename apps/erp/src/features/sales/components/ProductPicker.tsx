import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { PackageOpen, Search, SearchX } from 'lucide-react';
import { plural, SearchField } from '@qb/ui/components';
import type { ProductRow } from '../../../db/db.types';
import { useProductSearch } from '../hooks/use-product-search';
import { useTopSellers } from '../hooks/use-top-sellers';
import { ProductTile } from './ProductTile';

export interface ProductPickerProps {
  /** Quantity of each product already on the sale, by id (thousandths). */
  inTicket: ReadonlyMap<string, number>;
  onPick: (product: ProductRow) => void;
  /** Beside the search, in its sticky row: a compact link (today's sales on phones). */
  searchAside?: ReactNode;
}

function Notice({
  icon: Icon,
  title,
  children,
}: {
  icon: typeof SearchX;
  title: string;
  children: string;
}) {
  return (
    <div className="rounded-card bg-surface px-6 py-10 text-center shadow-card">
      <span className="mx-auto grid size-14 place-items-center rounded-full bg-well">
        <Icon aria-hidden="true" className="size-7 text-accent-text" strokeWidth={1.75} />
      </span>
      <p className="mt-3 font-semibold text-ink-strong">{title}</p>
      <p className="mx-auto mt-1 max-w-[40ch] text-small text-ink-muted">{children}</p>
    </div>
  );
}

/**
 * Finding what the customer asks for: the search first, and under it the best sellers to tap
 * without typing, or what the search finds. The search stays at the top of the screen while the
 * tiles scroll under it. Enter adds what the search points at (a single result, or the product
 * whose code was typed: a barcode reader types the code and Enter), and «/» brings the focus to
 * the search from anywhere on the screen. Tiles reflow with the column (container queries); each
 * row is as tall as its tallest tile.
 */
export function ProductPicker({ inTicket, onPick, searchAside }: ProductPickerProps) {
  const id = useId();
  const [query, setQuery] = useState('');
  const searching = query.trim().length > 0;
  const top = useTopSellers();
  const found = useProductSearch(query);
  const field = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement;
      const typing = target.closest('input, textarea, select, [contenteditable="true"], dialog');
      if (event.key === '/' && !typing && !event.ctrlKey && !event.metaKey && !event.altKey) {
        event.preventDefault();
        field.current?.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  const submit = () => {
    const code = query.trim().toLowerCase();
    const results = found?.products ?? [];
    const match =
      results.find((product) => product.sku?.toLowerCase() === code) ??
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
      {/* Canvas behind, a little wider than the column, so tiles and their shadows pass under it. */}
      <form
        role="search"
        onSubmit={(event) => {
          event.preventDefault();
          submit();
        }}
        className="sticky top-0 z-10 -mx-2 flex items-center gap-2 bg-canvas px-2 py-3"
      >
        <SearchField
          ref={field}
          aria-keyshortcuts="/"
          className="flex-1"
          id="sell-search"
          label="Buscar producto"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          onClear={() => setQuery('')}
          placeholder="Nombre o código"
          autoComplete="off"
          spellCheck={false}
          enterKeyHint="search"
          before={
            <Search
              aria-hidden="true"
              className="ml-3 size-5 shrink-0 self-center text-accent-text"
            />
          }
        />
        {searchAside}
      </form>
      <h2 id={id} aria-live="polite" className="mt-2 mb-3 text-small font-semibold text-ink-muted">
        {heading}
      </h2>
      {top?.catalogue === 0 ? (
        <Notice icon={PackageOpen} title="Aún no hay productos en este dispositivo">
          Se descargan al sincronizar. Comprueba la conexión en «Más».
        </Notice>
      ) : searching && found?.total === 0 ? (
        <Notice icon={SearchX} title={`Nada con «${query.trim()}»`}>
          Revisa cómo está escrito o busca por otra palabra del nombre.
        </Notice>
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
