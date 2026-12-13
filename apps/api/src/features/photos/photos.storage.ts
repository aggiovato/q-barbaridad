import type { StoredImage } from './photos.types';

/** Where the images live (R2 in production): written, read and removed by key. */
export interface PhotoStorage {
  put(key: string, bytes: ArrayBuffer, type: string): Promise<void>;
  get(key: string): Promise<StoredImage | undefined>;
  delete(keys: string[]): Promise<void>;
}
