/** A photo's address never changes content (a new photo is a new key): a year, immutable. */
export const IMAGE_CACHE_CONTROL = 'public, max-age=31536000, immutable';

/** The edit-time key a photo change keeps in a product's `field_times`. */
export const PHOTO_FIELD = 'image';

/** How often a photo change reads again when another write got in between. */
export const PHOTO_ATTEMPTS = 3;
