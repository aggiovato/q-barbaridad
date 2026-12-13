import { PHOTO_SIZES, photoKey, photoUrl, uuidv7Time } from '@qb/contracts';
import { can } from '@qb/domain';
import { AppError } from '../../lib/errors';
import { PHOTO_ATTEMPTS } from './photos.constants';
import type { PhotosService, PhotosServiceDependencies } from './photos.service';

/** Every stored size of a photo. */
const sizesOf = (key: string) => PHOTO_SIZES.map((size) => `${key}-${size}`);

export function createPhotosService({
  photos,
  storage,
  publicUrl,
  clock,
}: PhotosServiceDependencies): PhotosService {
  const urlOf = (key: string | null) => (key === null ? null : photoUrl(publicUrl, key, 512));

  /**
   * Sets the photo (or none) as of `changedAt` unless a later change is already there; the photo
   * it replaces is deleted once the product no longer points at it.
   */
  async function change(productId: string, imageKey: string | null, changedAt: number) {
    for (let attempt = 0; attempt < PHOTO_ATTEMPTS; attempt++) {
      const state = await photos.photoState(productId);
      if (!state) throw new AppError('product_not_found');
      if (state.changedAt > changedAt || state.imageKey === imageKey) {
        return { applied: false, imageUrl: urlOf(state.imageKey) };
      }
      const set = await photos.setPhoto(
        productId,
        { imageKey, changedAt, rev: state.rev },
        clock(),
      );
      if (set) {
        if (state.imageKey !== null) await storage.delete(sizesOf(state.imageKey));
        return { applied: true, imageUrl: urlOf(imageKey) };
      }
    }
    throw new AppError('sync_busy');
  }

  return {
    async upload(user, { productId, photoId, files }) {
      if (!can(user.role, 'product.edit')) throw new AppError('forbidden');
      const key = photoKey(productId, photoId);
      // Stored first, then pointed at: a product never names a photo that is not there.
      for (const size of PHOTO_SIZES) {
        await storage.put(`${key}-${size}`, files[size].bytes, files[size].type);
      }
      const reply = await change(productId, key, uuidv7Time(photoId));
      // A later change already won: this photo is nobody's.
      if (!reply.applied && reply.imageUrl !== urlOf(key)) await storage.delete(sizesOf(key));
      return reply;
    },

    async remove(user, { productId, removalId }) {
      if (!can(user.role, 'product.edit')) throw new AppError('forbidden');
      return change(productId, null, uuidv7Time(removalId));
    },

    image: (key) => storage.get(key),
  };
}
