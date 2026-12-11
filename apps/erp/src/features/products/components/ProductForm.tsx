import { useState, type FormEvent, type ReactNode } from 'react';
import { Link, useNavigate } from 'react-router';
import { CloudAlert, Lock } from 'lucide-react';
import { formatMoney, formatQty, parseMoney, qty, type Cents, type SaleUnit } from '@qb/domain';
import {
  Button,
  buttonClass,
  ChipCheckbox,
  cn,
  plural,
  ProductArt,
  productArt,
  Select,
  TextField,
} from '@qb/ui/components';
import type { ProductRow } from '../../../db/db.types';
import { Dialog } from '../../../components/Dialog';
import { Panel } from '../../../components/Panel';
import { notify } from '../../../lib/notice';
import { availableOf, stockText } from '../../../lib/stock';
import { createProduct, dismissRefusal, editProduct } from '../actions/save-product';
import type { Catalogue } from '../hooks/use-catalogue';
import {
  checkDraft,
  draftFrom,
  emptyDraft,
  marginNote,
  priceWarnings,
  refusalText,
  suggestedSlug,
} from '../products';
import { STORE_HOST, UNIT_OPTIONS } from '../products.constants';
import type { DraftField, ProductDraft, ProductValues } from '../products.types';
import { ArtGalleryDialog } from './ArtGalleryDialog';
import { SearchPreview } from './SearchPreview';
import { TextArea } from './TextArea';

export interface ProductFormProps {
  catalogue: Catalogue;
  /** The product to edit; none to create one. */
  product?: ProductRow;
  /** Under the side panels: what acts at once, outside the save (its lifecycle). */
  aside?: ReactNode;
}

/** The order errors are met in, so the first one gets the focus. */
const FIELD_ORDER: DraftField[] = [
  'name',
  'slug',
  'categoryId',
  'sku',
  'description',
  'cost',
  'price',
  'offerPrice',
  'openingStock',
];

const fieldId = (field: DraftField) => `product-${field}`;

const MARGIN_TONE = { ok: 'text-ink-muted', low: 'text-warning', loss: 'text-danger' } as const;

/** A value the form shows but does not edit: a term and its value, never input-shaped. */
function Fact({ term, children, note }: { term: string; children: ReactNode; note?: string }) {
  return (
    <div>
      <dt className="font-semibold text-ink-strong">{term}</dt>
      <dd className="mt-1 text-lead font-semibold tabular-nums">{children}</dd>
      {note && <dd className="text-small text-ink-muted">{note}</dd>}
    </div>
  );
}

/** The margin a typed price leaves, under its field. */
function MarginLine({ note }: { note: ReturnType<typeof marginNote> | undefined }) {
  if (!note?.text) return null;
  return (
    <p className={cn('mt-1 text-small font-semibold', MARGIN_TONE[note.tone])}>
      {note.tone === 'loss' ? 'Por debajo del coste: ' : ''}
      {note.text}
    </p>
  );
}

/**
 * Creates or edits a product. Everything is typed as text and checked on save, so nothing typed
 * is lost; errors say what to fix, the save bar counts them and the first takes the focus. The
 * owner's numbers lead when editing (price, then what is on the shelf); the store link follows
 * the name until changed and is fixed once the product exists. Saving works offline: the product
 * is on this device at once, a notice confirms it, and it travels when there is a connection.
 */
export function ProductForm({ catalogue, product, aside }: ProductFormProps) {
  const navigate = useNavigate();
  const creating = product === undefined;
  const [initial] = useState<ProductDraft>(() => (product ? draftFrom(product) : emptyDraft()));
  const [draft, setDraft] = useState<ProductDraft>(initial);
  const [errors, setErrors] = useState<Partial<Record<DraftField, string>>>({});
  const [editingSlug, setEditingSlug] = useState(false);
  const [gallery, setGallery] = useState(false);
  // Each opening starts the gallery afresh, on the tab of the current illustration.
  const [galleryOpenings, setGalleryOpenings] = useState(0);
  const [saving, setSaving] = useState(false);
  // A price under the cost or the shop's minimum waits here for the owner's confirmation.
  const [confirming, setConfirming] = useState<{ values: ProductValues; warnings: string[] }>();

  const others = catalogue.products.filter(({ id }) => id !== product?.id);
  const context = {
    productId: product?.id,
    lastCost: product?.lastCost,
    slugs: new Map(others.map(({ slug, id }) => [slug, id])),
    skus: new Map(others.flatMap(({ sku, id }) => (sku ? [[sku, id] as const] : []))),
    names: new Map(catalogue.products.map(({ id, name }) => [id, name])),
  };
  const category = catalogue.categories.find(({ id }) => id === draft.categoryId);
  const dirty = (Object.keys(draft) as (keyof ProductDraft)[]).some(
    (field) => field !== 'slugEdited' && draft[field] !== initial[field],
  );
  const errorCount = Object.values(errors).filter(Boolean).length;
  const refusal = product ? catalogue.refused.get(product.id) : undefined;

  const set = <K extends keyof ProductDraft>(field: K, value: ProductDraft[K]) => {
    setDraft((current) => {
      const next = { ...current, [field]: value };
      if (field === 'name' && creating && !current.slugEdited) {
        next.slug = suggestedSlug(String(value), context.slugs);
      }
      return next;
    });
    // A name that rewrites the slug clears the slug's error with its own.
    const follows = field === 'name' && creating && !draft.slugEdited;
    setErrors((current) => ({
      ...current,
      ...(field !== 'slugEdited' && { [field]: undefined }),
      ...(follows && { slug: undefined }),
    }));
  };

  // The margin as the price is typed: from the typed cost when creating, the last one when editing.
  const cost: Cents | undefined = creating ? parseMoney(draft.cost) : product.lastCost;
  const price = parseMoney(draft.price);
  const offer = parseMoney(draft.offerPrice);
  const priceNote =
    cost !== undefined && price ? marginNote(cost, price, catalogue.minMarginBp) : undefined;
  const offerNote =
    cost !== undefined && offer ? marginNote(cost, offer, catalogue.minMarginBp) : undefined;

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const checked = checkDraft(draft, context);
    if (!checked.ok) {
      setErrors(checked.errors);
      if (checked.errors.slug) setEditingSlug(true);
      const first = FIELD_ORDER.find((field) => checked.errors[field]);
      // After the slug field may have opened: focus on the next frame.
      if (first) requestAnimationFrame(() => document.getElementById(fieldId(first))?.focus());
      return;
    }
    // Only prices this save sets are questioned: an edit to the name never asks about margins.
    const pricesChanged =
      creating || draft.price !== initial.price || draft.offerPrice !== initial.offerPrice;
    const warnings = pricesChanged
      ? priceWarnings(checked.values, cost, catalogue.minMarginBp)
      : [];
    if (warnings.length > 0) setConfirming({ values: checked.values, warnings });
    else await save(checked.values);
  };

  const save = async (values: ProductValues) => {
    setSaving(true);
    try {
      if (creating) {
        await createProduct(values);
        notify(`Creaste «${values.name}»`);
      } else {
        const changed = await editProduct(product.id, values);
        notify(changed ? `Guardaste «${values.name}»` : 'No había cambios que guardar');
      }
      navigate('/productos');
    } finally {
      setSaving(false);
    }
  };

  const unitLabel = UNIT_OPTIONS.find(({ value }) => value === draft.unit)?.label ?? draft.unit;
  const slugLink = `${STORE_HOST}/producto/${draft.slug || '…'}`;

  const productPanel = (
    <Panel title="Producto">
      <TextField
        id={fieldId('name')}
        label="Nombre"
        autoComplete="off"
        maxLength={120}
        value={draft.name}
        error={errors.name}
        onChange={(event) => set('name', event.target.value)}
      />
      {creating && editingSlug ? (
        <TextField
          id={fieldId('slug')}
          label="Enlace en la tienda en línea"
          hint={`${slugLink} · Se elige ahora y ya no cambia.`}
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          maxLength={60}
          value={draft.slug}
          error={errors.slug}
          onChange={(event) => {
            set('slugEdited', true);
            set('slug', event.target.value.toLowerCase());
          }}
        />
      ) : (
        <p className="-mt-2 flex flex-wrap items-center gap-x-2 text-small text-ink-muted">
          {!creating && <Lock aria-hidden="true" className="size-3.5 shrink-0" />}
          <span className="min-w-0 break-all">
            Enlace: {STORE_HOST}/producto/
            <strong className="font-semibold text-ink">{draft.slug || '…'}</strong>
          </span>
          {creating ? (
            <button
              type="button"
              onClick={() => {
                setEditingSlug(true);
                requestAnimationFrame(() => document.getElementById(fieldId('slug'))?.focus());
              }}
              className="inline-flex h-control items-center rounded-control px-2 font-semibold text-accent-text hover:underline focus-visible:focus-ring"
            >
              Cambiar<span className="sr-only"> el enlace</span>
            </button>
          ) : (
            <span>No cambia, para que los enlaces compartidos sigan funcionando.</span>
          )}
        </p>
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        <div id={fieldId('categoryId')} tabIndex={-1} className="rounded-control">
          <Select
            name="category"
            label="Categoría"
            options={[
              ...(draft.categoryId ? [] : [{ value: '', label: 'Elige una categoría' }]),
              ...catalogue.categories.map(({ id, name }) => ({ value: id, label: name })),
            ]}
            value={draft.categoryId}
            onChange={(value) => set('categoryId', value)}
          />
          {errors.categoryId && (
            <p className="mt-1 text-small font-semibold text-danger">{errors.categoryId}</p>
          )}
        </div>
        {creating ? (
          <Select
            name="unit"
            label="Se vende"
            options={[...UNIT_OPTIONS]}
            value={draft.unit}
            onChange={(value) => set('unit', value as SaleUnit)}
          />
        ) : (
          <dl>
            <Fact term="Se vende">
              <span className="text-body font-normal">{unitLabel}</span>
            </Fact>
          </dl>
        )}
      </div>
      <TextField
        id={fieldId('sku')}
        label="Código de barras"
        hint="Opcional: el que lee el lector."
        autoComplete="off"
        maxLength={40}
        value={draft.sku}
        error={errors.sku}
        onChange={(event) => set('sku', event.target.value)}
      />
      <TextArea
        id={fieldId('description')}
        label="Descripción"
        hint="Opcional. Se lee en línea."
        maxLength={500}
        value={draft.description}
        error={errors.description}
        onChange={(event) => set('description', event.target.value)}
      />
    </Panel>
  );

  const pricePanel = (
    <Panel title="Precio">
      <div className="grid gap-4 sm:grid-cols-3">
        {creating ? (
          <TextField
            id={fieldId('cost')}
            label="Coste (CUP)"
            hint="Lo que te cuesta."
            inputMode="decimal"
            autoComplete="off"
            value={draft.cost}
            error={errors.cost}
            onChange={(event) => set('cost', event.target.value)}
          />
        ) : (
          <dl>
            <Fact term="Último coste" note="Cambia con las compras.">
              {cost === undefined ? '—' : formatMoney(cost, { compact: true })}
            </Fact>
          </dl>
        )}
        <div>
          <TextField
            id={fieldId('price')}
            label="Precio (CUP)"
            hint="Lo que paga el cliente."
            inputMode="decimal"
            autoComplete="off"
            value={draft.price}
            error={errors.price}
            onChange={(event) => set('price', event.target.value)}
          />
          {!errors.price && <MarginLine note={priceNote} />}
        </div>
        <div>
          <TextField
            id={fieldId('offerPrice')}
            label="Oferta (CUP)"
            hint="Opcional. Vacío, sin oferta."
            inputMode="decimal"
            autoComplete="off"
            value={draft.offerPrice}
            error={errors.offerPrice}
            onChange={(event) => set('offerPrice', event.target.value)}
          />
          {!errors.offerPrice && <MarginLine note={offerNote} />}
        </div>
      </div>
    </Panel>
  );

  return (
    <form noValidate onSubmit={submit} className="grid gap-6">
      {refusal && product && (
        <div
          role="alert"
          className="flex flex-wrap items-center gap-3 rounded-panel bg-danger-soft px-5 py-3 text-danger"
        >
          <CloudAlert aria-hidden="true" className="size-5 shrink-0" />
          <p className="min-w-0 flex-1 basis-60 font-semibold">
            El último cambio no se guardó: {refusalText(refusal)}. Corrígelo y guarda otra vez.
          </p>
          <Button variant="outline" onClick={() => void dismissRefusal(product.id)}>
            Entendido
          </Button>
        </div>
      )}

      <div className="grid min-w-0 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_18rem] xl:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="grid min-w-0 gap-6">
          {/* Editing, the numbers lead: the price is what changes most often. */}
          {creating ? productPanel : pricePanel}
          {creating ? pricePanel : productPanel}
          {creating && (
            <Panel title="Existencias">
              <TextField
                id={fieldId('openingStock')}
                label={`Existencias iniciales (${draft.unit})`}
                hint="Lo que hay ahora; vacío si aún no hay. Luego cambian con ventas, compras y recuentos."
                inputMode="decimal"
                autoComplete="off"
                className="sm:max-w-md"
                value={draft.openingStock}
                error={errors.openingStock}
                onChange={(event) => set('openingStock', event.target.value)}
              />
            </Panel>
          )}
        </div>

        <div className="grid min-w-0 gap-6">
          {product && (
            <Panel title="Existencias">
              <dl className="grid grid-cols-2 gap-4">
                <Fact term="Disponible">
                  <span className={cn(stockText(product) && 'text-warning')}>
                    {stockText(product) ?? formatQty(qty(availableOf(product)), product.unit)}
                  </span>
                </Fact>
                <Fact term="En el estante">{formatQty(product.onHand, product.unit)}</Fact>
                {product.reserved > 0 && (
                  <Fact term="Reservadas" note="En pedidos en línea abiertos.">
                    {formatQty(product.reserved, product.unit)}
                  </Fact>
                )}
              </dl>
              {product.onHand < 0 && (
                <p className="rounded-control bg-danger-soft px-3 py-2 text-small font-semibold text-danger">
                  Se vendió más de lo registrado: cuenta lo que hay en el estante.
                </p>
              )}
            </Panel>
          )}

          <Panel title="Imagen">
            <div className="flex flex-wrap items-center gap-4">
              <span className="grid size-24 shrink-0 place-items-center rounded-card bg-well p-1.5">
                <ProductArt
                  art={productArt(draft.artKey, category?.slug)}
                  sizes="96px"
                  className="size-full"
                />
              </span>
              <div className="grid min-w-0 flex-1 basis-40 gap-2">
                <p className="text-small text-ink-muted">
                  {draft.artKey
                    ? 'La ilustración elegida, la misma que se ve en línea.'
                    : `Sin ilustración propia: se ve la de ${category ? `«${category.name}»` : 'la tienda'}.`}
                </p>
                <Button
                  variant="outline"
                  onClick={() => {
                    setGalleryOpenings((count) => count + 1);
                    setGallery(true);
                  }}
                >
                  {draft.artKey ? 'Cambiar ilustración' : 'Elegir ilustración'}
                </Button>
              </div>
            </div>
          </Panel>

          <Panel title="Tienda en línea">
            <ChipCheckbox
              label="Se vende en línea"
              checked={draft.online}
              onChange={(event) => set('online', event.target.checked)}
              className="justify-self-start"
            />
            {draft.online ? (
              <SearchPreview
                name={draft.name.trim()}
                slug={draft.slug}
                description={draft.description}
                price={offer || price || undefined}
                shopName={catalogue.shopName}
              />
            ) : (
              <p className="text-small text-ink-muted">
                Solo se vende en el mostrador: no aparece en línea ni en buscadores.
              </p>
            )}
          </Panel>
          {aside}
        </div>
      </div>

      <div className="sticky bottom-[calc(4.5rem+env(safe-area-inset-bottom))] z-10 -mx-4 flex flex-wrap items-center justify-end gap-x-3 gap-y-1 border-t border-line bg-canvas px-4 py-3 sm:-mx-6 sm:px-6 lg:bottom-0 lg:mx-0 lg:rounded-panel lg:border lg:px-5">
        <p role="status" className="mr-auto text-small font-semibold empty:hidden">
          {errorCount > 0 ? (
            <span className="text-danger">Revisa {plural(errorCount, 'dato', 'datos')}</span>
          ) : (
            dirty && <span className="text-ink-muted">Cambios sin guardar</span>
          )}
        </p>
        <Link to="/productos" className={buttonClass('ghost')}>
          {dirty ? 'Descartar' : 'Cancelar'}
        </Link>
        <Button type="submit" disabled={saving}>
          {creating ? 'Crear' : 'Guardar'}
          {/* Short on phones so both actions share one row; the full name is always read. */}
          <span className="max-sm:sr-only">{creating ? ' producto' : ' cambios'}</span>
        </Button>
      </div>

      <Dialog
        open={confirming !== undefined}
        onClose={() => setConfirming(undefined)}
        title="¿Guardar con este precio?"
      >
        <div className="grid gap-4 p-5">
          <ul className="grid list-disc gap-1 pl-5">
            {confirming?.warnings.map((warning) => (
              <li key={warning}>{warning}</li>
            ))}
          </ul>
          <p className="text-small text-ink-muted">
            Puede tener sentido en una liquidación. Si no, revisa el precio.
          </p>
          <div className="flex flex-wrap justify-end gap-2">
            <Button variant="outline" data-autofocus onClick={() => setConfirming(undefined)}>
              Revisar el precio
            </Button>
            <Button
              disabled={saving}
              onClick={() => {
                const pending = confirming;
                setConfirming(undefined);
                if (pending) void save(pending.values);
              }}
            >
              Guardar igualmente
            </Button>
          </div>
        </div>
      </Dialog>

      <ArtGalleryDialog
        key={galleryOpenings}
        open={gallery}
        onClose={() => setGallery(false)}
        value={draft.artKey}
        category={category}
        onPick={(artKey) => set('artKey', artKey)}
      />
    </form>
  );
}
