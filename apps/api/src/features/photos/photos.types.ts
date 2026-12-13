import type { PhotoSize, PhotoType } from '@qb/contracts';

/** One size of a photo as it arrived: its bytes and what they are. */
export interface PhotoFile {
  bytes: ArrayBuffer;
  type: PhotoType;
}

/** A new photo for a product, both sizes; its id (UUID v7) says when it was taken. */
export interface PhotoUpload {
  productId: string;
  photoId: string;
  files: Record<PhotoSize, PhotoFile>;
}

/** A photo taken away; the removal's own id (UUID v7) says when. */
export interface PhotoRemoval {
  productId: string;
  removalId: string;
}

/** What a photo change reads of its product: its photo and when it last changed. */
export interface ProductPhotoState {
  imageKey: string | null;
  /** The device time (ms) of the latest photo change, as the edit times of the other fields. */
  changedAt: number;
  rev: number;
}

/** A stored image ready to answer with. */
export interface StoredImage {
  body: ReadableStream;
  type: string;
  etag: string;
}
