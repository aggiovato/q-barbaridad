import {
  PHOTO_MAX_BYTES,
  PHOTO_SIZES,
  PHOTO_TYPES,
  PhotoParams,
  type PhotoType,
} from '@qb/contracts';
import { Hono } from 'hono';
import type { AppEnv } from '../../env';
import { AppError } from '../../lib/errors';
import { services } from '../../services';
import { requireSession } from '../auth/session.middleware';
import { IMAGE_CACHE_CONTROL } from './photos.constants';
import type { PhotoFile } from './photos.types';

const isPhotoType = (type: string): type is PhotoType =>
  (PHOTO_TYPES as readonly string[]).includes(type);

/** The first bytes say what a file really is, whatever it claims: WebP or JPEG only. */
function looksLike(bytes: ArrayBuffer, type: PhotoType) {
  const head = new Uint8Array(bytes.slice(0, 12));
  if (type === 'image/jpeg') return head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff;
  const text = String.fromCharCode(...head);
  return text.startsWith('RIFF') && text.slice(8, 12) === 'WEBP';
}

/** One size from the form: a WebP or JPEG within its limit, or the upload is refused. */
async function fileOf(form: FormData, size: (typeof PHOTO_SIZES)[number]): Promise<PhotoFile> {
  const file = form.get(String(size));
  if (!(file instanceof File) || !isPhotoType(file.type) || file.size > PHOTO_MAX_BYTES[size]) {
    throw new AppError('invalid_photo');
  }
  const bytes = await file.arrayBuffer();
  if (!looksLike(bytes, file.type)) throw new AppError('invalid_photo');
  return { bytes, type: file.type };
}

/**
 * `/photos/products/:productId/:photoId`: the ERP sends a product's new photo (PUT, both sizes
 * as form fields named by size) or takes it away (DELETE, the id being the removal's). Signed in;
 * only the owner may.
 */
export const photosController = new Hono<AppEnv>()
  .use(requireSession)
  .put('/products/:productId/:photoId', async (c) => {
    const { productId, photoId } = PhotoParams.parse(c.req.param());
    const form = await c.req.formData().catch(() => {
      throw new AppError('invalid_photo');
    });
    const [small, large] = await Promise.all([fileOf(form, 256), fileOf(form, 512)]);
    const reply = await services(c.env).photos.upload(c.get('user'), {
      productId,
      photoId,
      files: { 256: small, 512: large },
    });
    return c.json(reply);
  })
  .delete('/products/:productId/:photoId', async (c) => {
    const { productId, photoId } = PhotoParams.parse(c.req.param());
    return c.json(
      await services(c.env).photos.remove(c.get('user'), { productId, removalId: photoId }),
    );
  });

/** `/images/products/…`: a stored size, for anyone, kept a year (a new photo is a new key). */
export const imagesController = new Hono<AppEnv>().get('/products/:productId/:file', async (c) => {
  const key = `products/${c.req.param('productId')}/${c.req.param('file')}`;
  const image = await services(c.env).photos.image(key);
  if (!image) return c.json({ code: 'not_found' }, 404);
  if (c.req.header('If-None-Match') === image.etag) return c.body(null, 304);
  // Read with CORS, the ERP's service worker can keep it for offline use (an opaque answer
  // would weigh megabytes in the device's quota).
  c.header('Access-Control-Allow-Origin', '*');
  c.header('Cache-Control', IMAGE_CACHE_CONTROL);
  c.header('Content-Type', image.type);
  c.header('ETag', image.etag);
  return c.body(image.body);
});
