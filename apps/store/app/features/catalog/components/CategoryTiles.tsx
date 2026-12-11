import { useId } from 'react';
import { LayoutGrid } from 'lucide-react';
import { Link } from 'react-router';
import { ProductArt } from '@qb/ui/components';
import { countProducts } from '../../../lib/plural';
import { useShopNav } from '../data/shop-nav';

/**
 * Category entry tiles for the home page. Six tiles (five categories plus the whole catalog) so
 * rows of 2, 3 or 6 always close.
 */
export function CategoryTiles() {
  const id = useId();
  const nav = useShopNav();
  return (
    <section aria-labelledby={id} className="@container">
      <h2 id={id} className="mb-3 text-title font-bold">
        Compra por categoría
      </h2>
      <ul className="grid grid-cols-2 gap-3 @xl:grid-cols-3 @6xl:grid-cols-6">
        {nav.categories.map((category) => (
          <li key={category.slug}>
            <Link
              to={`/catalogo/${category.slug}`}
              className="group relative flex h-32 flex-col overflow-hidden rounded-card bg-surface p-4 pr-16 shadow-card transition-shadow hover:shadow-pop"
            >
              <span className="text-lead font-bold text-ink-strong group-hover:text-accent-text">
                {category.name}
              </span>
              <span className="text-small text-ink-muted">{category.blurb}</span>
              <ProductArt
                art={category.tile}
                sizes="96px"
                className="absolute -right-1 -bottom-2 size-24 transition-transform duration-300 motion-safe:group-hover:-translate-y-1"
              />
            </Link>
          </li>
        ))}
        <li>
          <Link
            to="/catalogo"
            className="group flex h-32 flex-col justify-between rounded-card bg-accent p-4 text-on-accent shadow-card transition-colors hover:bg-accent-hover"
          >
            <LayoutGrid className="size-7" aria-hidden="true" />
            <span>
              <span className="block text-lead font-bold">Todo el catálogo</span>
              <span className="text-small tabular-nums">{countProducts(nav.total)}</span>
            </span>
          </Link>
        </li>
      </ul>
    </section>
  );
}
