import {
  assertMinMargin,
  changeLifecycle,
  freeSlug,
  isPriceChange,
  qty,
  slugify,
  type BasisPoints,
  type Cents,
} from '@qb/domain';
import { Rejection } from '../push.rejection';
import {
  EDITABLE_FIELDS,
  type CommandOf,
  type EditableField,
  type FieldTimes,
  type ProductState,
} from '../push.types';
import type { CommandScope, PushWork } from '../push.work';

/** A SKU is optional: blank means none. */
const skuOf = (sku: string | null | undefined) => sku || null;

function assertCategory(work: PushWork, categoryId: string | null) {
  if (categoryId !== null && !work.context.categories.has(categoryId)) {
    throw new Rejection('not_found', `No category ${categoryId}`);
  }
}

/** Claims a SKU for a product, unless another product has it. */
function claimSku(work: PushWork, sku: string | null, productId: string) {
  if (sku === null) return;
  const owner = work.context.skuOwners.get(sku);
  if (owner !== undefined && owner !== productId) {
    throw new Rejection('sku_taken', `SKU ${sku} belongs to ${owner}`);
  }
  work.context.skuOwners.set(sku, productId);
}

/** The price and the offer (while one runs) must both leave the shop's minimum margin. */
function assertPrices(cost: Cents, price: Cents, offer: Cents | null, minimum: BasisPoints) {
  assertMinMargin(cost, price, minimum);
  if (offer !== null) assertMinMargin(cost, offer, minimum);
}

/** A new product: its prices and cost, its opening stock as a fact, its slug for the store. */
export function createProduct(
  { payload }: CommandOf<'product.create'>,
  work: PushWork,
  scope: CommandScope,
) {
  if (work.hasProduct(payload.productId)) {
    throw new Rejection('already_exists', `Product ${payload.productId} exists`);
  }
  assertCategory(work, payload.categoryId);
  assertPrices(payload.cost, payload.price, payload.offerPrice, work.context.rules.minMarginBp);
  const sku = skuOf(payload.sku);
  claimSku(work, sku, payload.productId);
  // A slug the person chose is theirs or nothing: never silently renumbered, since it is the
  // product's address. Without one the server picks the first free form of the name.
  if (payload.slug !== undefined && work.context.slugs.has(payload.slug)) {
    throw new Rejection('slug_taken', `Slug ${payload.slug} belongs to another product`);
  }
  const slug = payload.slug ?? freeSlug(slugify(payload.name), work.context.slugs);
  work.context.slugs.add(slug);

  const fieldTimes: FieldTimes = Object.fromEntries(
    EDITABLE_FIELDS.map((field) => [field, scope.at]),
  );
  work.addProduct({
    id: payload.productId,
    name: payload.name,
    slug,
    sku,
    categoryId: payload.categoryId,
    unit: payload.unit,
    description: payload.description || null,
    artKey: payload.artKey,
    lifecycle: 'active',
    online: payload.online,
    averageCost: payload.cost,
    lastCost: payload.cost,
    price: payload.price,
    offerPrice: payload.offerPrice,
    onHand: qty(0),
    reserved: qty(0),
    fieldTimes,
    rev: undefined,
  });
  work.priceChange({
    id: work.newId(),
    productId: payload.productId,
    averageCostCents: payload.cost,
    lastCostCents: payload.cost,
    priceCents: payload.price,
    reason: 'edit',
    effectiveAt: scope.at,
    byUser: scope.user.id,
    deviceId: scope.user.deviceId,
  });
  if (payload.openingStock > 0) {
    work.moveStock(
      [{ productId: payload.productId, delta: payload.openingStock, reason: 'opening' }],
      scope,
    );
  }
}

/**
 * An edit changes only the fields it carries, and each only if nobody set it later: edits made
 * offline on two devices merge field by field, the latest of each winning whenever it arrives.
 */
export function editProduct(
  { payload }: CommandOf<'product.edit'>,
  work: PushWork,
  scope: CommandScope,
) {
  const product = work.product(payload.productId);
  const wins = (field: EditableField) =>
    payload[field] !== undefined && (product.fieldTimes[field] ?? 0) <= scope.at;

  const next: Partial<ProductState> = {};
  if (wins('name') && payload.name !== undefined) next.name = payload.name;
  if (wins('categoryId') && payload.categoryId !== undefined) {
    assertCategory(work, payload.categoryId);
    next.categoryId = payload.categoryId;
  }
  if (wins('sku')) next.sku = skuOf(payload.sku);
  if (wins('description')) next.description = payload.description || null;
  if (wins('price') && payload.price !== undefined) next.price = payload.price;
  if (wins('offerPrice') && payload.offerPrice !== undefined) next.offerPrice = payload.offerPrice;
  if (wins('online') && payload.online !== undefined) next.online = payload.online;
  if (wins('artKey') && payload.artKey !== undefined) next.artKey = payload.artKey;

  const price = next.price ?? product.price;
  if (next.price !== undefined || next.offerPrice !== undefined) {
    assertPrices(
      product.lastCost,
      price,
      next.offerPrice !== undefined ? next.offerPrice : product.offerPrice,
      work.context.rules.minMarginBp,
    );
  }
  if (next.sku !== undefined) claimSku(work, next.sku, product.id);

  const priceChanged = isPriceChange(
    { cost: product.lastCost, price: product.price },
    { cost: product.lastCost, price },
  );
  for (const field of EDITABLE_FIELDS) if (field in next) product.fieldTimes[field] = scope.at;
  Object.assign(product, next);
  work.touch(product.id);
  if (priceChanged) {
    work.priceChange({
      id: work.newId(),
      productId: product.id,
      averageCostCents: product.averageCost,
      lastCostCents: product.lastCost,
      priceCents: price,
      reason: 'edit',
      effectiveAt: scope.at,
      byUser: scope.user.id,
      deviceId: scope.user.deviceId,
    });
  }
}

/** Pause, resume, retire or bring back a product; it is never deleted. */
export function changeProductLifecycle(
  { payload }: CommandOf<'product.lifecycle'>,
  work: PushWork,
) {
  const product = work.product(payload.productId);
  product.lifecycle = changeLifecycle(product.lifecycle, payload.action);
  work.touch(product.id);
}
