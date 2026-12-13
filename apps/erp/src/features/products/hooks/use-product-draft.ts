import { useState } from 'react';
import { useNavigate } from 'react-router';
import { parseMoney, type Cents } from '@qb/domain';
import type { ProductRow } from '../../../db/db.types';
import { notify } from '../../../lib/notice';
import { createProduct, editProduct } from '../actions/save-product';
import { checkDraft, draftFrom, emptyDraft, priceWarnings, suggestedSlug } from '../products';
import type { DraftContext, DraftField, ProductDraft, ProductValues } from '../products.types';
import type { Catalogue } from './use-catalogue';

/** The order errors are met in, so the first one gets the focus. */
const FIELD_ORDER: DraftField[] = [
  'name',
  'categoryId',
  'sku',
  'cost',
  'price',
  'openingStock',
  'offerPercent',
  'slug',
  'description',
];

/** The id each field's control carries, to focus it from an error. */
export const fieldId = (field: DraftField) => `product-${field}`;

/** Focuses a field once the next render has drawn it (the slug field may have just opened). */
const focusField = (field: DraftField) =>
  requestAnimationFrame(() => document.getElementById(fieldId(field))?.focus());

/**
 * The product form's state and its save: what was typed (text until checked, so nothing is
 * lost), the errors, whether anything changed, the slug following the name until the person
 * changes it, and saving: checked, then confirmed when a price goes under the cost or the shop's
 * minimum, then written on this device with a notice. The form only draws it.
 */
export function useProductDraft(catalogue: Catalogue, product: ProductRow | undefined) {
  const navigate = useNavigate();
  const creating = product === undefined;
  const [initial] = useState<ProductDraft>(() => (product ? draftFrom(product) : emptyDraft()));
  const [draft, setDraft] = useState<ProductDraft>(initial);
  const [errors, setErrors] = useState<Partial<Record<DraftField, string>>>({});
  const [editingSlug, setEditingSlug] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  // A price under the cost or the shop's minimum waits here for the owner's confirmation.
  const [confirming, setConfirming] = useState<{ values: ProductValues; warnings: string[] }>();

  const others = catalogue.products.filter(({ id }) => id !== product?.id);
  const context: DraftContext = {
    productId: product?.id,
    lastCost: product?.lastCost,
    slugs: new Map(others.map(({ slug, id }) => [slug, id])),
    skus: new Map(others.flatMap(({ sku, id }) => (sku ? [[sku, id] as const] : []))),
    names: new Map(catalogue.products.map(({ id, name }) => [id, name])),
  };
  const dirty =
    !saved &&
    (Object.keys(draft) as (keyof ProductDraft)[]).some(
      (field) => field !== 'slugEdited' && draft[field] !== initial[field],
    );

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

  const editSlug = () => {
    setEditingSlug(true);
    focusField('slug');
  };

  // The margin is worked out from the typed cost when creating, the last purchase's when editing.
  const cost: Cents | undefined = creating ? parseMoney(draft.cost) : product.lastCost;

  const save = async (values: ProductValues) => {
    setSaving(true);
    try {
      if (creating) {
        await createProduct(values);
        notify(`Creaste «${values.name}»`);
      } else {
        await editProduct(product.id, values);
        notify(`Guardaste «${values.name}»`);
      }
      // Saved: leaving is no longer losing anything.
      setSaved(true);
      navigate('/productos');
    } finally {
      setSaving(false);
    }
  };

  const submit = async () => {
    const checked = checkDraft(draft, context);
    if (!checked.ok) {
      setErrors(checked.errors);
      if (checked.errors.slug) setEditingSlug(true);
      const first = FIELD_ORDER.find((field) => checked.errors[field]);
      if (first) focusField(first);
      return;
    }
    // Only prices this save sets are questioned: an edit to the name never asks about margins.
    const pricesChanged =
      creating ||
      draft.price !== initial.price ||
      draft.offerActive !== initial.offerActive ||
      draft.offerPercent !== initial.offerPercent;
    const warnings = pricesChanged
      ? priceWarnings(checked.values, cost, catalogue.minMarginBp)
      : [];
    if (warnings.length > 0) setConfirming({ values: checked.values, warnings });
    else await save(checked.values);
  };

  return {
    creating,
    draft,
    set,
    errors,
    errorCount: Object.values(errors).filter(Boolean).length,
    dirty,
    saving,
    cost,
    editingSlug,
    editSlug,
    submit,
    confirming,
    confirm: () => {
      const pending = confirming;
      setConfirming(undefined);
      if (pending) void save(pending.values);
    },
    cancelConfirm: () => setConfirming(undefined),
    slugs: context.slugs,
  };
}

export type ProductDraftState = ReturnType<typeof useProductDraft>;
