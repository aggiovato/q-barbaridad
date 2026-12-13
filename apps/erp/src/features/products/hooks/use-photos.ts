import { photoSrcSet } from '@qb/contracts';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../../../db/database';
import type { PendingPhoto } from '../../../db/db.types';

/** What a product shows: a photo (its sources) or, without one, its illustration. */
export interface PhotoSource {
  src: string;
  srcSet: string;
}

// One address per blob for the page's life: made while rendering, so it must be the same each
// time. Few photos wait at once; reloading the app frees them.
const blobUrls = new WeakMap<Blob, string>();
const blobUrl = (blob: Blob) => {
  let url = blobUrls.get(blob);
  if (!url) {
    url = URL.createObjectURL(blob);
    blobUrls.set(blob, url);
  }
  return url;
};

/** The photo changes still waiting on this device, by product. */
export function usePendingPhotos(): ReadonlyMap<string, PendingPhoto> {
  const pending = useLiveQuery(() => db.photos.toArray(), [], []);
  return new Map(pending.map((photo) => [photo.productId, photo]));
}

/**
 * The photo a product shows: one made here and not yet sent wins (or its removal), then the
 * server's. None for its illustration.
 */
export function photoSource(
  imageUrl: string | null,
  pending: PendingPhoto | undefined,
): PhotoSource | undefined {
  if (pending) {
    if (!pending.sizes) return undefined;
    const small = blobUrl(pending.sizes.small);
    const large = blobUrl(pending.sizes.large);
    return { src: large, srcSet: `${small} 256w, ${large} 512w` };
  }
  return imageUrl ? { src: imageUrl, srcSet: photoSrcSet(imageUrl) } : undefined;
}
