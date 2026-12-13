import type { ProductPhotoState } from './photos.types';

/** The products' side of photos: read one product's photo, set it if nothing changed since. */
export interface PhotosRepository {
  photoState(productId: string): Promise<ProductPhotoState | undefined>;
  /**
   * Sets the photo (or none) as of `changedAt`, only if the product is still at `rev`; tells
   * devices to pull it again. False when something changed since it was read.
   */
  setPhoto(
    productId: string,
    change: { imageKey: string | null; changedAt: number; rev: number },
    now: number,
  ): Promise<boolean>;
}
