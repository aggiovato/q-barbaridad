import { ImageIcon } from 'lucide-react';
import type { SaleUnit } from '@qb/domain';
import { cn, Select, TextField } from '@qb/ui/components';
import type { CategoryRow } from '../../../db/db.types';
import { Panel } from '../../../components/Panel';
import { fieldId, type ProductDraftState } from '../hooks/use-product-draft';
import { UNIT_OPTIONS } from '../products.constants';
import { ProductImage } from './ProductImage';

export interface ProductFieldsProps {
  form: ProductDraftState;
  categories: readonly CategoryRow[];
  /** Opens the gallery to change the illustration. */
  onChooseArt: () => void;
}

/**
 * «Producto»: who it is. The illustration leads, in the same place creating and editing, and is
 * itself the way to the gallery; beside it the name, then category, unit and barcode. The unit
 * is fixed once the product exists, as its sales are counted in it.
 */
export function ProductFields({ form, categories, onChooseArt }: ProductFieldsProps) {
  const { draft, set, errors, creating } = form;
  const category = categories.find(({ id }) => id === draft.categoryId);
  const unitLabel = UNIT_OPTIONS.find(({ value }) => value === draft.unit)?.label ?? draft.unit;
  return (
    <Panel title="Producto">
      <div className="flex items-start gap-4">
        <button
          type="button"
          onClick={onChooseArt}
          className="group grid shrink-0 justify-items-center gap-1 rounded-card focus-visible:focus-ring"
        >
          <span
            className={cn(
              'grid size-20 place-items-center overflow-hidden rounded-card bg-well transition-shadow group-hover:shadow-[inset_0_0_0_2px_var(--color-line-control)] sm:size-24',
              // A photo fills the well; an illustration sits inside it.
              !form.photo && 'p-1.5',
            )}
          >
            <ProductImage
              photo={form.photo}
              artKey={draft.artKey}
              categorySlug={category?.slug}
              sizes="96px"
              className="size-full"
            />
          </span>
          <span className="inline-flex items-center gap-1 text-small font-semibold text-accent-text">
            <ImageIcon aria-hidden="true" className="size-3.5" />
            Cambiar
            <span className="sr-only">
              {' '}
              la imagen
              {form.photo || draft.artKey
                ? ''
                : `, ahora la de ${category ? `«${category.name}»` : 'la tienda'}`}
            </span>
          </span>
        </button>
        <TextField
          id={fieldId('name')}
          label="Nombre"
          autoComplete="off"
          maxLength={120}
          value={draft.name}
          error={errors.name}
          onChange={(event) => set('name', event.target.value)}
          className="min-w-0 flex-1"
        />
      </div>
      <div className="grid gap-4 min-[25rem]:grid-cols-2 md:grid-cols-3">
        <Select
          id={fieldId('categoryId')}
          name="category"
          variant="form"
          label="Categoría"
          options={[
            ...(draft.categoryId ? [] : [{ value: '', label: 'Elige una' }]),
            ...categories.map(({ id, name }) => ({ value: id, label: name })),
          ]}
          value={draft.categoryId}
          error={errors.categoryId}
          onChange={(value) => set('categoryId', value)}
        />
        {creating ? (
          <Select<SaleUnit>
            name="unit"
            variant="form"
            label="Se vende"
            options={UNIT_OPTIONS}
            value={draft.unit}
            onChange={(value) => set('unit', value)}
          />
        ) : (
          <dl>
            <dt className="font-semibold text-ink-strong">Se vende</dt>
            <dd className="mt-1.5 flex h-field items-center">{unitLabel}</dd>
          </dl>
        )}
        <TextField
          id={fieldId('sku')}
          label="Código de barras"
          placeholder="Opcional"
          autoComplete="off"
          maxLength={40}
          value={draft.sku}
          error={errors.sku}
          onChange={(event) => set('sku', event.target.value)}
          className="min-[25rem]:col-span-2 md:col-span-1"
        />
      </div>
    </Panel>
  );
}
