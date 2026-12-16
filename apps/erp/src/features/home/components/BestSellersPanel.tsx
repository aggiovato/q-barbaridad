import { ProductArt, productArt, plural } from '@qb/ui/components';
import { Panel } from '../../../components/Panel';
import type { DayBestSeller } from '../hooks/use-day';

/** «Lo que más sale hoy»: the four products in the most sales today, with their art. */
export function BestSellersPanel({ bestSellers }: { bestSellers: DayBestSeller[] }) {
  return (
    <Panel title="Lo que más sale hoy">
      {bestSellers.length === 0 ? (
        <p className="text-ink-muted">Aparecerá en cuanto se venda algo.</p>
      ) : (
        <ol className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {bestSellers.map(({ productId, name, sales, artKey, categorySlug }) => {
            return (
              <li key={productId} className="grid gap-2">
                <span className="grid aspect-square place-items-center rounded-card bg-well p-3">
                  <ProductArt
                    art={productArt(artKey, categorySlug)}
                    sizes="128px"
                    className="size-full"
                  />
                </span>
                <span className="leading-tight font-semibold">{name}</span>
                <span className="text-small text-ink-muted">
                  en {plural(sales, 'venta', 'ventas')}
                </span>
              </li>
            );
          })}
        </ol>
      )}
    </Panel>
  );
}
