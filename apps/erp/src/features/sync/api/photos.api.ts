import { PhotoReply } from '@qb/contracts';
import type { PendingPhoto } from '../../../db/db.types';
import { apiFetch } from '../../../lib/api';

/** Sends a product's new photo (both sizes) or its removal; the server keeps the latest. */
export async function sendPhoto({ productId, photoId, sizes }: PendingPhoto) {
  const path = `/photos/products/${productId}/${photoId}`;
  if (sizes === null) return PhotoReply.parse(await apiFetch(path, { method: 'DELETE' }));
  const body = new FormData();
  body.set('256', sizes.small);
  body.set('512', sizes.large);
  return PhotoReply.parse(await apiFetch(path, { method: 'PUT', body }));
}
