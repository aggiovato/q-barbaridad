import type { PhotoStorage } from './photos.storage';

/** The images in an R2 bucket, each with its content type kept beside it. */
export function createR2PhotoStorage(bucket: R2Bucket): PhotoStorage {
  return {
    async put(key, bytes, type) {
      await bucket.put(key, bytes, { httpMetadata: { contentType: type } });
    },
    async get(key) {
      const object = await bucket.get(key);
      if (!object) return undefined;
      return {
        body: object.body,
        type: object.httpMetadata?.contentType ?? 'application/octet-stream',
        etag: object.httpEtag,
      };
    },
    async delete(keys) {
      if (keys.length > 0) await bucket.delete(keys);
    },
  };
}
