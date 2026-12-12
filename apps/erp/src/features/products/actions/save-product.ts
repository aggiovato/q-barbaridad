import { changeLifecycle, qty, type LifecycleAction } from '@qb/domain';
import { uuidv7 } from '@qb/contracts';
import { db } from '../../../db/database';
import type { ProductRow } from '../../../db/db.types';
import { recordCommand } from '../../sync';
import { editChanges } from '../products';
import type { ProductValues } from '../products.types';

/**
 * A new product, on this device at once and queued for the server in one transaction: it can
 * be sold straight away, offline included. Returns its id.
 */
export function createProduct(values: ProductValues): Promise<string> {
  return db.transaction('rw', [db.products, db.outbox], async () => {
    const at = Date.now();
    const productId = uuidv7(at);
    await recordCommand(
      'product.create',
      {
        productId,
        name: values.name,
        slug: values.slug,
        categoryId: values.categoryId,
        unit: values.unit,
        sku: values.sku,
        description: values.description,
        cost: values.cost,
        price: values.price,
        offer: values.offer,
        openingStock: values.openingStock,
        online: values.online,
        artKey: values.artKey,
      },
      at,
    );
    const row: ProductRow = {
      id: productId,
      name: values.name,
      slug: values.slug,
      categoryId: values.categoryId,
      sku: values.sku,
      unit: values.unit,
      description: values.description,
      lifecycle: 'active',
      online: values.online,
      averageCost: values.cost,
      lastCost: values.cost,
      price: values.price,
      offerPrice: values.offerPrice,
      offer: values.offer,
      onHand: values.openingStock,
      reserved: qty(0),
      imageUrl: null,
      artKey: values.artKey,
      // The server numbers it; until a pull brings its row, the device's copy is version 0.
      rev: 0,
    };
    await db.products.add(row);
    return productId;
  });
}

/** Saves what changed; nothing changed, nothing queued. Returns whether there was a change. */
export function editProduct(productId: string, values: ProductValues): Promise<boolean> {
  return db.transaction('rw', [db.products, db.outbox], async () => {
    const product = await db.products.get(productId);
    if (!product) throw new Error(`No product ${productId} on this device`);
    const changes = editChanges(product, values);
    if (Object.keys(changes).length === 0) return false;
    await recordCommand('product.edit', { productId, ...changes });
    // The offer price follows the price and the offer, as the server works it out.
    const offerChanged = 'price' in changes || 'offer' in changes;
    await db.products.update(productId, {
      ...changes,
      ...(offerChanged && { offerPrice: values.offerPrice }),
    });
    return true;
  });
}

/** Pauses, resumes, retires or brings back a product; it is never deleted. */
export function setLifecycle(productId: string, action: LifecycleAction): Promise<void> {
  return db.transaction('rw', [db.products, db.outbox], async () => {
    const product = await db.products.get(productId);
    if (!product) throw new Error(`No product ${productId} on this device`);
    const lifecycle = changeLifecycle(product.lifecycle, action);
    await recordCommand('product.lifecycle', { productId, action });
    await db.products.update(productId, { lifecycle });
  });
}

/** Clears what the server refused for a product, once the owner has read it. */
export function dismissRefusal(productId: string): Promise<number> {
  return db.rejected
    .filter(
      ({ command }) => 'productId' in command.payload && command.payload.productId === productId,
    )
    .delete();
}
