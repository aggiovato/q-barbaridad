import {
  activeOfferPrice,
  cents,
  freeSlug,
  isOfferPercent,
  offerPriceFor,
  isSlug,
  margin,
  parseMoney,
  parseQty,
  qty,
  QTY_SCALE,
  slugify,
  type BasisPoints,
  type Cents,
  type Offer,
} from '@qb/domain';
import type { ProductRow } from '../../db/db.types';
import { stockNote } from '../../lib/stock';
import { formatAmountInput, formatPrice } from '../../lib/money';
import { queryWords, searchText, sellingPrice } from '../../lib/product';
import {
  PLACE_FILTERS,
  STATE_FILTERS,
  type DraftCheck,
  type DraftContext,
  type DraftField,
  type PlaceFilter,
  type ProductDraft,
  type ProductFilters,
  type ProductValues,
  type StateFilter,
} from './products.types';

/* ---- the list ---- */

const pick = <T extends string>(options: readonly T[], value: string | null, fallback: T): T =>
  options.find((option) => option === value) ?? fallback;

/** The list's filters live in the URL (`?q=&estado=&donde=&pocas=1`), so they survive a reload. */
export const readFilters = (params: URLSearchParams): ProductFilters => ({
  query: params.get('q') ?? '',
  state: pick<StateFilter>(STATE_FILTERS, params.get('estado'), 'current'),
  place: pick<PlaceFilter>(PLACE_FILTERS, params.get('donde'), 'all'),
  low: params.get('pocas') === '1',
});

export function writeFilters({ query, state, place, low }: ProductFilters): URLSearchParams {
  const params = new URLSearchParams();
  if (query) params.set('q', query);
  if (state !== 'current') params.set('estado', state);
  if (place !== 'all') params.set('donde', place);
  if (low) params.set('pocas', '1');
  return params;
}

/** Sold out or running low, as the counter says it. */
export const isLow = (product: ProductRow) => stockNote(product) !== undefined;

/**
 * What a product's price leaves now, for the owner's list: the margin of what the customer pays
 * (the offer while one runs) over the last cost, and how it stands against the shop's minimum.
 * None without a cost (the assistant's device has none).
 */
export function productMargin(product: ProductRow, minimum: BasisPoints) {
  if (product.lastCost === undefined) return undefined;
  const price = sellingPrice(product);
  const { onPrice } = margin(product.lastCost, price);
  if (onPrice === undefined) return undefined;
  return { onPrice, tone: marginTone(product.lastCost, price, minimum) };
}

/**
 * The products the filters keep, by name. The search matches every word in the name, the
 * barcode or the slug, accents and case ignored.
 */
export function filterProducts(products: readonly ProductRow[], filters: ProductFilters) {
  const words = queryWords(filters.query);
  return products
    .filter(({ lifecycle }) =>
      filters.state === 'all'
        ? true
        : filters.state === 'current'
          ? lifecycle !== 'retired'
          : lifecycle === filters.state,
    )
    .filter(({ online }) => filters.place === 'all' || online === (filters.place === 'online'))
    .filter((product) => !filters.low || isLow(product))
    .filter((product) => {
      if (words.length === 0) return true;
      const { name, code } = searchText(product);
      return words.every((word) => name.includes(word) || code.includes(word));
    })
    .sort((a, b) => a.name.localeCompare(b.name, 'es'));
}

/* ---- the form ---- */

export const emptyDraft = (): ProductDraft => ({
  name: '',
  slug: '',
  slugEdited: false,
  // Chosen on purpose: a default would quietly file goods under the first category.
  categoryId: '',
  unit: 'u',
  sku: '',
  description: '',
  cost: '',
  price: '',
  offerActive: false,
  offerPercent: '',
  openingStock: '',
  online: true,
  artKey: null,
});

export const draftFrom = (product: ProductRow): ProductDraft => ({
  name: product.name,
  slug: product.slug,
  slugEdited: true,
  categoryId: product.categoryId ?? '',
  unit: product.unit,
  sku: product.sku ?? '',
  description: product.description ?? '',
  cost: product.lastCost === undefined ? '' : formatAmountInput(product.lastCost),
  price: formatAmountInput(product.price),
  offerActive: product.offer.active,
  offerPercent: product.offer.percent === null ? '' : String(product.offer.percent),
  openingStock: '',
  online: product.online,
  artKey: product.artKey,
});

/**
 * The price the typed offer leaves, as the server will work it out; none while the offer is off
 * or its price or percent is not a valid one yet.
 */
export function draftOfferPrice(draft: ProductDraft): Cents | undefined {
  const price = parseMoney(draft.price);
  const percent = Number(draft.offerPercent.trim());
  if (!draft.offerActive || !price || !/^\d+$/.test(draft.offerPercent.trim())) return undefined;
  return isOfferPercent(percent) ? offerPriceFor(price, percent) : undefined;
}

/** The slug a new product gets while the person has not changed it: the free form of its name. */
export const suggestedSlug = (name: string, slugs: ReadonlyMap<string, string>) =>
  name.trim() ? freeSlug(slugify(name), new Set(slugs.keys())) : '';

/** A no-break space: a figure and its unit never part at the end of a line. */
const NBSP = '\u00a0';

/** «25 %» from basis points, the way the shop reads a margin. */
export const percent = (bp: BasisPoints) =>
  `${new Intl.NumberFormat('es', { maximumFractionDigits: 1 }).format(bp / 100)}${NBSP}%`;

export type MarginTone = 'ok' | 'low' | 'loss';

/**
 * How a price stands against its cost: a loss below the cost, low under the shop's minimum
 * margin (advice, never a refusal), otherwise fine.
 */
export function marginTone(cost: Cents, price: Cents, minimum: BasisPoints): MarginTone {
  const { onPrice, belowCost } = margin(cost, price);
  if (belowCost) return 'loss';
  return minimum > 0 && (onPrice ?? 0) < minimum ? 'low' : 'ok';
}

/**
 * What a price leaves over the cost, as the form shows it beside the price: the margin on the
 * price and per unit, and whether it is under the shop's minimum or below the cost.
 */
export function marginNote(cost: Cents, price: Cents, minimum: BasisPoints) {
  const { unit, onPrice } = margin(cost, price);
  const text =
    onPrice === undefined
      ? undefined
      : `${percent(onPrice)} de margen · ${formatPrice(unit).replace(' ', NBSP)}${NBSP}por unidad`;
  return { tone: marginTone(cost, price, minimum), text };
}

/**
 * What a checked product's prices leave that the owner should confirm before saving: a price or
 * an offer under the cost or under the shop's minimum margin. The minimum is advice: a clearance
 * offer may go under it on purpose.
 */
export function priceWarnings(
  values: ProductValues,
  cost: Cents | undefined,
  minimum: BasisPoints,
) {
  if (cost === undefined) return [];
  const warnings: string[] = [];
  const check = (what: string, amount: Cents) => {
    const tone = marginTone(cost, amount, minimum);
    const { onPrice } = margin(cost, amount);
    if (tone === 'loss')
      warnings.push(`${what} (${formatPrice(amount)}) está por debajo del costo.`);
    else if (tone === 'low') {
      warnings.push(
        `${what} deja ${onPrice === undefined ? 'menos' : percent(onPrice)} de margen, menos del mínimo de la tienda (${percent(minimum)}).`,
      );
    }
  };
  check('El precio', values.price);
  if (values.offerPrice !== null) check('La oferta', values.offerPrice);
  return warnings;
}

/**
 * Checks what was typed. Errors name the problem and how to fix it; the server checks again,
 * so a device that is behind can still be refused there (the sync status says so).
 */
export function checkDraft(draft: ProductDraft, context: DraftContext): DraftCheck {
  const errors: Partial<Record<DraftField, string>> = {};
  const creating = context.productId === undefined;
  const otherThan = (owner: string | undefined) =>
    owner !== undefined && owner !== context.productId;

  const name = draft.name.trim();
  if (!name) errors.name = 'Escribe el nombre del producto.';
  else if (name.length > 120) errors.name = 'El nombre no puede pasar de 120 caracteres.';

  // The slug comes from the name: with no name yet, only the name is asked for.
  const slug = draft.slug.trim();
  if (creating && name) {
    if (!isSlug(slug)) {
      errors.slug =
        'Usa minúsculas sin acentos, números y guiones entre palabras, por ejemplo «arroz-1-lb».';
    } else if (otherThan(context.slugs.get(slug))) {
      errors.slug = `Otro producto ya usa este enlace. Prueba con «${freeSlug(slug, new Set(context.slugs.keys()))}».`;
    }
  }

  if (!draft.categoryId) {
    errors.categoryId = 'Elige su categoría: es la sección donde aparece en la tienda.';
  }

  const sku = draft.sku.trim();
  const skuOwner = sku ? context.skus.get(sku) : undefined;
  if (sku.length > 40) errors.sku = 'El código no puede pasar de 40 caracteres.';
  else if (skuOwner !== undefined && otherThan(skuOwner)) {
    errors.sku = `Este código ya es de «${context.names.get(skuOwner) ?? 'otro producto'}».`;
  }

  const description = draft.description.trim();
  if (description.length > 500) {
    errors.description = 'La descripción no puede pasar de 500 caracteres.';
  }

  let cost = context.lastCost;
  if (creating) {
    cost = parseMoney(draft.cost);
    if (cost === undefined) errors.cost = 'Escribe lo que te cuesta, por ejemplo 195 o 195,50.';
  }

  const price = parseMoney(draft.price);
  if (price === undefined || price === 0) {
    errors.price = 'Escribe el precio de venta, por ejemplo 260.';
  }

  // Switched off, a percent that is not valid is simply not kept; switched on, it must be.
  const typed = draft.offerPercent.trim();
  const offerPercent = /^\d+$/.test(typed) && isOfferPercent(Number(typed)) ? Number(typed) : null;
  if (draft.offerActive && offerPercent === null) {
    errors.offerPercent = 'Escribe cuánto descuenta, un número entero del 1 al 90.';
  }
  const offer: Offer = {
    active: draft.offerActive && offerPercent !== null,
    percent: offerPercent,
  };

  let openingStock = qty(0);
  if (creating && draft.openingStock.trim()) {
    const counted = parseQty(draft.openingStock);
    if (counted === undefined) {
      errors.openingStock = 'Escribe cuántos hay, por ejemplo 12 o 3,5.';
    } else if (draft.unit === 'u' && counted % QTY_SCALE !== 0) {
      errors.openingStock = 'Por unidad se cuentan enteros: escribe un número sin decimales.';
    } else {
      openingStock = counted;
    }
  }

  if (Object.keys(errors).length > 0) return { ok: false, errors };
  return {
    ok: true,
    values: {
      name,
      slug,
      categoryId: draft.categoryId || null,
      unit: draft.unit,
      sku: sku || null,
      description: description || null,
      cost: cost ?? cents(0),
      price: price ?? cents(0),
      offer,
      offerPrice: activeOfferPrice(price ?? cents(0), offer),
      openingStock,
      online: draft.online,
      artKey: draft.artKey,
    },
  };
}

/** The fields an edit may change, as the device keeps them. */
type EditField =
  'name' | 'categoryId' | 'sku' | 'description' | 'price' | 'offer' | 'online' | 'artKey';

const same = (a: unknown, b: unknown) =>
  typeof a === 'object' && a !== null ? JSON.stringify(a) === JSON.stringify(b) : a === b;

/** The fields an edit changed: only those travel, so a later edit elsewhere keeps its own. */
export function editChanges(product: ProductRow, values: ProductValues) {
  const next: Pick<ProductRow, EditField> = {
    name: values.name,
    categoryId: values.categoryId,
    sku: values.sku,
    description: values.description,
    price: values.price,
    offer: values.offer,
    online: values.online,
    artKey: values.artKey,
  };
  const changes: Partial<Pick<ProductRow, EditField>> = {};
  for (const field of Object.keys(next) as EditField[]) {
    if (!same(next[field], product[field])) Object.assign(changes, { [field]: next[field] });
  }
  return changes;
}

const REFUSALS: Record<string, string> = {
  slug_taken: 'otro producto ya usa este enlace',
  sku_taken: 'otro producto ya tiene este código',
  forbidden: 'tu usuario no puede hacer este cambio',
  invalid_transition: 'ese cambio de estado no era posible',
};

/** Why the server refused a product's change, in the shop's words. */
export const refusalText = (code: string) => REFUSALS[code] ?? 'el servidor no lo aceptó';
