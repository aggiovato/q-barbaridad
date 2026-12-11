import { describe, expect, it } from 'vitest';
import { ART_GALLERY, isArtKey, productArt } from './ProductArt';

describe('the art gallery', () => {
  it('names every illustration once', () => {
    const keys = ART_GALLERY.flatMap(({ items }) => items.map(({ key }) => key));
    expect(new Set(keys).size).toBe(keys.length);
    expect(keys.every(isArtKey)).toBe(true);
  });

  it('falls back to the category’s art, then to the generic bag', () => {
    expect(productArt('rice', 'hogar')).toBe('rice');
    expect(productArt(null, 'hogar')).toBe('cat-hogar');
    expect(productArt('gone', 'hogar')).toBe('cat-hogar');
    expect(productArt(null, 'otra')).toBe('generic');
    expect(productArt(null)).toBe('generic');
  });
});
