import { Link } from 'react-router';
import { CloudAlert } from 'lucide-react';
import { formatQty, type BasisPoints } from '@qb/domain';
import { Badge, cn, panelClass } from '@qb/ui/components';
import type { CategoryRow, ProductRow } from '../../../db/db.types';
import { formatPrice } from '../../../lib/money';
import { availableText, RECOUNT_TEXT, stockNote } from '../../../lib/stock';
import { UnsentBadge } from '../../sync';
import { photoSource, usePendingPhotos, type PhotoSource } from '../hooks/use-photos';
import { percent, productMargin } from '../products';
import { ProductImage } from './ProductImage';
import { MARGIN_INK } from './margin-ink';

export interface ProductListProps {
  products: readonly ProductRow[];
  categories: readonly CategoryRow[];
  pending: ReadonlySet<string>;
  refused: ReadonlyMap<string, string>;
  minMarginBp: BasisPoints;
  /** The owner: rows open the product, and margins show. The assistant only reads. */
  editable: boolean;
}

interface RowProps {
  product: ProductRow;
  category: CategoryRow | undefined;
}

function Art({ product, category, photo }: RowProps & { photo: PhotoSource | undefined }) {
  return (
    <span
      className={cn(
        'grid size-12 shrink-0 place-items-center overflow-hidden rounded-card bg-well',
        !photo && 'p-1',
      )}
    >
      <ProductImage
        photo={photo}
        artKey={product.artKey}
        categorySlug={category?.slug}
        sizes="48px"
        shadow="edge"
        className="size-full"
      />
    </span>
  );
}

function Price({ product }: { product: ProductRow }) {
  if (product.offerPrice === null) {
    return (
      <span className="font-bold whitespace-nowrap tabular-nums">{formatPrice(product.price)}</span>
    );
  }
  return (
    <span className="flex flex-col items-end leading-tight">
      <span className="font-bold whitespace-nowrap text-promo-text tabular-nums">
        <span className="sr-only">En oferta: </span>
        {formatPrice(product.offerPrice)}
      </span>
      <s className="text-caption whitespace-nowrap text-ink-muted tabular-nums">
        <span className="sr-only">antes </span>
        {formatPrice(product.price)}
      </s>
    </span>
  );
}

/** The margin the price leaves over the last cost, in warning ink under the shop's minimum. */
function Margin({ product, minimum }: { product: ProductRow; minimum: BasisPoints }) {
  const value = productMargin(product, minimum);
  if (!value) return <span className="text-ink-muted">—</span>;
  return (
    <span className={cn('font-semibold whitespace-nowrap tabular-nums', MARGIN_INK[value.tone])}>
      {percent(value.onPrice)}
      {value.tone !== 'ok' && (
        <span className="sr-only">
          {value.tone === 'loss' ? ', por debajo del coste' : ', bajo el mínimo de la tienda'}
        </span>
      )}
    </span>
  );
}

/**
 * What can be sold, in the counter's words when it is short («Quedan 3 u», «Agotado»), what
 * online orders hold under it, and «Recontar» when the count fell below zero.
 */
function Stock({ product }: { product: ProductRow }) {
  const note = stockNote(product);
  return (
    <span className="flex flex-col items-end gap-0.5 leading-tight">
      <span
        className={cn(
          'whitespace-nowrap tabular-nums',
          note === 'out' && 'font-semibold text-danger',
          note === 'low' && 'font-semibold text-warning',
        )}
      >
        {availableText(product)}
      </span>
      {product.reserved > 0 && (
        <span className="text-caption whitespace-nowrap text-ink-muted tabular-nums">
          {formatQty(product.reserved, product.unit)} reservadas
        </span>
      )}
      {product.onHand < 0 && (
        <Badge tone="danger">
          <span title={RECOUNT_TEXT}>Recontar</span>
          <span className="sr-only">. {RECOUNT_TEXT}</span>
        </Badge>
      )}
    </span>
  );
}

/** Where it stands: paused or retired, counter-only, a change unsent or refused. */
function States({
  product,
  pending,
  refused,
}: {
  product: ProductRow;
  pending: boolean;
  refused: boolean;
}) {
  return (
    <span className="flex flex-wrap gap-1.5">
      {product.lifecycle === 'paused' && <Badge tone="warning">Pausado</Badge>}
      {product.lifecycle === 'retired' && <Badge>Retirado</Badge>}
      {product.lifecycle !== 'retired' && !product.online && <Badge>Solo mostrador</Badge>}
      {refused ? (
        <Badge tone="danger">
          <CloudAlert aria-hidden="true" className="size-3.5" />
          No se guardó
        </Badge>
      ) : (
        pending && <UnsentBadge />
      )}
    </span>
  );
}

function Name({ product, editable }: { product: ProductRow; editable: boolean }) {
  const name = (
    <span
      className={cn(
        'font-semibold text-ink-strong',
        product.lifecycle === 'retired' && 'text-ink-muted',
      )}
    >
      {product.name}
    </span>
  );
  if (!editable) return name;
  // The link covers the whole row (its ::after), so the row is one large target with one name;
  // the row draws its focus ring (has-[a:focus-visible]).
  return (
    <Link
      to={`/productos/${product.id}`}
      className="rounded-sm outline-none after:absolute after:inset-0 hover:underline"
    >
      {name}
    </Link>
  );
}

function detail(product: ProductRow, category: CategoryRow | undefined) {
  return [category?.name ?? 'Sin categoría', product.sku].filter(Boolean).join(' · ');
}

/**
 * The catalogue as rows: a list on phones, a table from tablets up. Each row says what the shop
 * needs at a glance: the art, the price (the offer first), for the owner the margin it leaves,
 * what can still be sold and its state.
 */
export function ProductList({
  products,
  categories,
  pending,
  refused,
  minMarginBp,
  editable,
}: ProductListProps) {
  const photos = usePendingPhotos();
  const photoOf = (product: ProductRow) => photoSource(product.imageUrl, photos.get(product.id));
  const categoryOf = new Map(categories.map((category) => [category.id, category]));
  const categoryFor = (product: ProductRow) =>
    product.categoryId ? categoryOf.get(product.categoryId) : undefined;
  const states = (product: ProductRow) => (
    <States product={product} pending={pending.has(product.id)} refused={refused.has(product.id)} />
  );

  return (
    <>
      <ul className={cn(panelClass('none'), 'divide-y divide-line md:hidden')}>
        {products.map((product) => {
          const category = categoryFor(product);
          return (
            <li
              key={product.id}
              className={cn(
                'relative flex items-start gap-3 px-4 py-3',
                editable &&
                  'transition-colors hover:bg-canvas has-[a:focus-visible]:focus-ring has-[a:focus-visible]:z-10',
              )}
            >
              <Art product={product} category={category} photo={photoOf(product)} />
              <div className="grid min-w-0 flex-1 gap-1">
                <Name product={product} editable={editable} />
                <span className="truncate text-small text-ink-muted">
                  {detail(product, category)}
                </span>
                {states(product)}
              </div>
              <div className="grid shrink-0 justify-items-end gap-1 text-right">
                <Price product={product} />
                {editable && (
                  <span className="text-caption">
                    <span className="text-ink-muted">Margen </span>
                    <Margin product={product} minimum={minMarginBp} />
                  </span>
                )}
                <Stock product={product} />
              </div>
            </li>
          );
        })}
      </ul>

      <div className={cn(panelClass('none'), 'max-md:hidden')}>
        <table className="w-full text-left">
          {/* The column labels stick under the screen bar, so the figures keep their names. */}
          <thead className="sticky top-(--screen-bar-h,0px) z-[5] text-small text-ink-muted [&_th]:border-b [&_th]:border-line [&_th]:bg-surface">
            <tr>
              <th scope="col" className="rounded-tl-panel py-3 pl-5 font-semibold">
                Producto
              </th>
              <th scope="col" className="w-40 px-4 py-3 font-semibold max-xl:hidden">
                Categoría
              </th>
              <th scope="col" className="w-32 px-4 py-3 text-right font-semibold">
                Precio
              </th>
              {editable && (
                <th scope="col" className="w-24 px-4 py-3 text-right font-semibold">
                  Margen
                </th>
              )}
              <th scope="col" className="w-36 rounded-tr-panel py-3 pr-5 text-right font-semibold">
                Disponible
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {products.map((product) => {
              const category = categoryFor(product);
              return (
                <tr
                  key={product.id}
                  className={cn(
                    'relative align-middle',
                    editable &&
                      'transition-colors hover:bg-canvas has-[a:focus-visible]:focus-ring has-[a:focus-visible]:z-10',
                  )}
                >
                  <td className="py-3 pl-5">
                    <span className="flex min-w-0 items-center gap-3">
                      <Art product={product} category={category} photo={photoOf(product)} />
                      <span className="grid min-w-0 gap-0.5">
                        <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
                          <Name product={product} editable={editable} />
                          {states(product)}
                        </span>
                        {/* From 1280 px the category has its own column; the barcode stays here. */}
                        <span className="truncate text-small text-ink-muted xl:hidden">
                          {detail(product, category)}
                        </span>
                        {product.sku && (
                          <span className="truncate text-small text-ink-muted max-xl:hidden">
                            {product.sku}
                          </span>
                        )}
                      </span>
                    </span>
                  </td>
                  <td className="px-4 py-3 text-ink-muted max-xl:hidden">
                    {category?.name ?? 'Sin categoría'}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Price product={product} />
                  </td>
                  {editable && (
                    <td className="px-4 py-3 text-right">
                      <Margin product={product} minimum={minMarginBp} />
                    </td>
                  )}
                  <td className="py-3 pr-5 text-right">
                    <Stock product={product} />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </>
  );
}
