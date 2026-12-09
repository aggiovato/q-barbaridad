import { useId, useState } from 'react';
import { SearchX, PackageOpen } from 'lucide-react';
import { plural } from '@qb/ui/components';
import type { ProductRow } from '../../../db/db.types';
import { useProductSearch } from '../hooks/use-product-search';
import { useTopSellers } from '../hooks/use-top-sellers';
import { ProductSearch } from './ProductSearch';
import { ProductTile } from './ProductTile';

export interface ProductPickerProps {
  /** Quantity of each product already on the sale, by id (thousandths). */
  inTicket: ReadonlyMap<string, number>;
  onPick: (product: ProductRow) => void;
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
 * without typing, or what the search finds. Tiles reflow with the column (container queries).
 */
export function ProductPicker({ inTicket, onPick }: ProductPickerProps) {
  const id = useId();
  const [query, setQuery] = useState('');
  const searching = query.trim().length > 0;
  const top = useTopSellers();
  const found = useProductSearch(query);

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
      <ProductSearch value={query} onChange={setQuery} />
      <h2 id={id} aria-live="polite" className="mt-5 mb-3 text-small font-semibold text-ink-muted">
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
