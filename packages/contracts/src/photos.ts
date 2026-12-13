import { z } from 'zod';
import { Id } from './primitives';

/**
 * Product photos. The ERP makes each in two square sizes on the device (a small one for lists
 * and tiles, a large one for cards and pages) and sends both; the API keeps them in R2 under one
 * key and serves them for a year (a new photo is a new key). A row's `imageUrl` is the large one;
 * the small one is the same address ending in its own size.
 */
export const PHOTO_SIZES = [256, 512] as const;
export type PhotoSize = (typeof PHOTO_SIZES)[number];

/** WebP where the browser can make it; JPEG from those that cannot (older Safari). */
export const PHOTO_TYPES = ['image/webp', 'image/jpeg'] as const;
export type PhotoType = (typeof PHOTO_TYPES)[number];

/** Each size's limit in bytes: generous for a square at that size, small for costly data. */
export const PHOTO_MAX_BYTES = { 256: 60_000, 512: 200_000 } as const satisfies Record<
  PhotoSize,
  number
>;

/** Where a photo is stored: one per product, a new id for each new photo. */
export const photoKey = (productId: string, photoId: string) => `products/${productId}/${photoId}`;

/** A size's address under the API's public origin. */
export const photoUrl = (origin: string, key: string, size: PhotoSize) =>
  `${origin}/images/${key}-${size}`;

/** `srcset` for an `imageUrl`: both sizes, so a list loads the small one. */
export const photoSrcSet = (imageUrl: string) =>
  PHOTO_SIZES.map((size) => `${imageUrl.replace(/-\d+$/, `-${size}`)} ${size}w`).join(', ');

/** The path of a photo upload or removal for a product: the photo's id says when it was made. */
export const PhotoParams = z.object({ productId: Id, photoId: Id });

/** What an upload or removal did: newer news may have been there already. */
export const PhotoReply = z.object({
  applied: z.boolean(),
  imageUrl: z.url().nullable(),
});
export type PhotoReply = z.infer<typeof PhotoReply>;
