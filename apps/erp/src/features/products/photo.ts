import { PHOTO_MAX_BYTES, type PhotoSize } from '@qb/contracts';

/** The two sizes of a photo made on this device, ready to keep and to send. */
export interface PhotoSizes {
  small: Blob;
  large: Blob;
}

/** Qualities tried in turn until a size fits its limit: most photos fit at the first. */
const QUALITIES = [0.82, 0.7, 0.55] as const;

function encode(canvas: HTMLCanvasElement, type: string, quality: number) {
  return new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, quality));
}

/** One square size, cropped from the centre (cards and tiles are square), within its limit. */
async function square(image: ImageBitmap, size: PhotoSize): Promise<Blob> {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('No 2D canvas');
  const side = Math.min(image.width, image.height);
  context.imageSmoothingQuality = 'high';
  context.drawImage(
    image,
    (image.width - side) / 2,
    (image.height - side) / 2,
    side,
    side,
    0,
    0,
    size,
    size,
  );
  for (const quality of QUALITIES) {
    // WebP where the browser makes it; an older Safari answers PNG, so JPEG instead.
    let blob = await encode(canvas, 'image/webp', quality);
    if (blob?.type !== 'image/webp') blob = await encode(canvas, 'image/jpeg', quality);
    if (blob && blob.size <= PHOTO_MAX_BYTES[size]) return blob;
  }
  throw new Error(`The photo does not fit ${PHOTO_MAX_BYTES[size]} bytes at ${size} px`);
}

/**
 * A photo from the camera or the files, made small here before anything is sent (data is
 * costly): a square 256 px for lists and 512 px for cards, turned as the camera held it.
 */
export async function photoSizes(file: Blob): Promise<PhotoSizes> {
  const image = await createImageBitmap(file, { imageOrientation: 'from-image' });
  try {
    return { small: await square(image, 256), large: await square(image, 512) };
  } finally {
    image.close();
  }
}
