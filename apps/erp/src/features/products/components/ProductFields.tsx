import { Lock } from 'lucide-react';
import type { SaleUnit } from '@qb/domain';
import { Select, TextArea, TextField } from '@qb/ui/components';
import type { CategoryRow } from '../../../db/db.types';
import { Panel } from '../../../components/Panel';
import { fieldId, type ProductDraftState } from '../hooks/use-product-draft';
import { STORE_HOST, UNIT_OPTIONS } from '../products.constants';

export interface ProductFieldsProps {
  form: ProductDraftState;
  categories: readonly CategoryRow[];
}

/**
 * «Producto»: the name, the store link (suggested from the name, changeable only while
 * creating, then fixed with a lock so shared links keep working), category, unit, barcode and
 * description. The unit is fixed once the product exists, as its sales are counted in it.
 */
export function ProductFields({ form, categories }: ProductFieldsProps) {
  const { draft, set, errors, creating } = form;
  const unitLabel = UNIT_OPTIONS.find(({ value }) => value === draft.unit)?.label ?? draft.unit;
  return (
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
      {creating && form.editingSlug ? (
        <TextField
          id={fieldId('slug')}
          label="Enlace en la tienda en línea"
          hint={`${STORE_HOST}/producto/${draft.slug || '…'} · Se elige ahora y ya no cambia.`}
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
              onClick={form.editSlug}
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
        <Select
          id={fieldId('categoryId')}
          name="category"
          label="Categoría"
          options={[
            ...(draft.categoryId ? [] : [{ value: '', label: 'Elige una categoría' }]),
            ...categories.map(({ id, name }) => ({ value: id, label: name })),
          ]}
          value={draft.categoryId}
          error={errors.categoryId}
          onChange={(value) => set('categoryId', value)}
        />
        {creating ? (
          <Select<SaleUnit>
            name="unit"
            label="Se vende"
            options={UNIT_OPTIONS}
            value={draft.unit}
            onChange={(value) => set('unit', value)}
          />
        ) : (
          <dl>
            <dt className="font-semibold text-ink-strong">Se vende</dt>
            <dd className="mt-1">{unitLabel}</dd>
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
}
