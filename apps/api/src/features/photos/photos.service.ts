import type { PhotoReply } from '@qb/contracts';
import type { Clock } from '../../lib/clock';
import type { SessionUser } from '../auth/auth.types';
import type { PhotosRepository } from './photos.repository';
import type { PhotoStorage } from './photos.storage';
import type { PhotoRemoval, PhotoUpload, StoredImage } from './photos.types';

/**
 * Product photos: one per product, set or taken away by the owner from any device, offline
 * included. Each change carries the id it was made with (UUID v7, so its time): the latest wins,
 * whatever order they arrive in, and sending one again changes nothing.
 */
export interface PhotosService {
  upload(user: SessionUser, upload: PhotoUpload): Promise<PhotoReply>;
  remove(user: SessionUser, removal: PhotoRemoval): Promise<PhotoReply>;
  /** One stored size, for anyone (the store's pages show them). */
  image(key: string): Promise<StoredImage | undefined>;
}

export interface PhotosServiceDependencies {
  photos: PhotosRepository;
  storage: PhotoStorage;
  /** The API's public origin, the base of each photo's address. */
  publicUrl: string;
  clock: Clock;
}
