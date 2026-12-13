import { uuidv7 } from '@qb/contracts';
import { db } from '../../../db/database';
import { requestSync } from '../../sync';
import type { PhotoSizes } from '../photo';

/**
 * Keeps a product's new photo on this device and asks for a sync to send it: it shows at once,
 * offline included. It replaces any change still waiting for that product.
 */
export async function queuePhoto(productId: string, sizes: PhotoSizes) {
  await db.photos.put({ productId, photoId: uuidv7(), sizes });
  requestSync();
}

/** Takes a product's photo away (it goes back to its illustration), sent on the next sync. */
export async function queuePhotoRemoval(productId: string) {
  await db.photos.put({ productId, photoId: uuidv7(), sizes: null });
  requestSync();
}
