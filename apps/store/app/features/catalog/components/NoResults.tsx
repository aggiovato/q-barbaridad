import { useId } from 'react';
import { SearchX } from 'lucide-react';
import { Link } from 'react-router';
import { buttonClass, panelClass, cn } from '@qb/ui/components';
import { plural } from '../../../lib/plural';

/** A way out of an empty result, with how many products it leads to. */
export interface Rescue {
  /** What it drops: the filters, or the category the search ran in. */
  kind: 'filters' | 'category';
  to: string;
  count: number;
}

const RESCUE = {
  filters: { label: 'Quitar filtros', where: 'sin los filtros' },
  category: { label: 'Buscar en todo el catálogo', where: 'en otras categorías' },
} as const;

/** Everyday words that always find something, offered when a search finds nothing. */
const TRY = ['arroz', 'jabón', 'café', 'libreta'] as const;

export interface NoResultsProps {
  q: string;
  /** Where the search ran, when narrower than the whole catalog (a category name). */
  scope?: string;
  rescue: Rescue | null;
}

/**
 * The catalog's empty result. It names the cause (a search, or the filters), leads with the way
 * out that fixes it (`rescue`: drop the filters, search the whole catalog) and offers words that
 * always find something; the categories are already beside it (menu or chips). A brand moment: the well disc with Caja Clara's
 * striped circle behind it.
 */
export function NoResults({ q, scope, rescue }: NoResultsProps) {
  const id = useId();
  return (
    <section
      aria-labelledby={id}
      className={cn(
        panelClass('none'),
        'relative isolate overflow-hidden px-5 py-10 text-center sm:px-10 sm:py-12',
      )}
    >
      <div aria-hidden="true" className="relative mx-auto size-24">
        <div className="absolute -top-3 -left-16 -z-10">
          <div className="animate-drift stripes size-[4.5rem] text-[color-mix(in_oklab,var(--color-accent)_26%,transparent)] [animation-delay:-6s]" />
        </div>
        <div className="grid size-24 place-items-center rounded-full bg-well">
          <SearchX className="size-10 text-accent-text" strokeWidth={1.75} />
        </div>
      </div>

      <h2 id={id} className="mt-5 text-title font-bold text-balance break-words">
        {q
          ? `No encontramos «${q}»${scope ? ` en ${scope}` : ''}`
          : 'No hay productos con estos filtros'}
      </h2>
      <p className="mx-auto mt-2 max-w-[44ch] text-ink-muted">
        {rescue
          ? `Hay ${plural(rescue.count, 'resultado', 'resultados')} ${RESCUE[rescue.kind].where}.`
          : q
            ? 'Revisa cómo está escrito o prueba con una palabra más corta.'
            : 'Quita algún filtro para ver más productos.'}
      </p>

      <div className="mt-6 flex flex-wrap justify-center gap-3">
        {rescue && (
          <Link to={rescue.to} className={buttonClass('primary')}>
            {RESCUE[rescue.kind].label}
            <span className="rounded-full bg-[color-mix(in_oklab,var(--color-on-accent)_18%,transparent)] px-2 text-caption font-bold tabular-nums">
              {rescue.count}
            </span>
          </Link>
        )}
        <Link to="/catalogo" className={buttonClass(rescue ? 'outline' : 'primary')}>
          Ver todo el catálogo
        </Link>
      </div>

      {q && !rescue && (
        <p className="mt-6 text-ink-muted">
          Prueba con{' '}
          {TRY.map((word, index) => (
            <span key={word}>
              <Link
                to={`/catalogo?q=${encodeURIComponent(word)}`}
                className="inline-flex min-h-8 items-center rounded-sm font-semibold text-accent-text underline decoration-1 underline-offset-4 hover:decoration-2 focus-visible:focus-ring"
              >
                {word}
              </Link>
              {index < TRY.length - 2 ? ', ' : index === TRY.length - 2 ? ' o ' : ''}
            </span>
          ))}
          .
        </p>
      )}
    </section>
  );
}
