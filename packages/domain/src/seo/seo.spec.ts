import { describe, expect, it } from 'vitest';
import { cents } from '../money/money';
import { seoDescription, seoTitle } from './seo';
import { SEO_DESCRIPTION_MAX } from './seo.types';

const shopName = 'Q’Barbaridad';

describe('search snippets', () => {
  it('title the page with the product and the shop', () => {
    expect(seoTitle({ name: ' Arroz ', shopName })).toBe('Arroz · Q’Barbaridad');
  });

  it('describe it with its own description when it has one', () => {
    expect(
      seoDescription({
        name: 'Arroz',
        description: 'Grano  largo,\npor libra.',
        price: cents(26000),
        shopName,
      }),
    ).toBe('Grano largo, por libra.');
  });

  it('say its price and how to get it when it has none', () => {
    expect(
      seoDescription({ name: 'Arroz', description: '  ', price: cents(26000), shopName }),
    ).toBe('Arroz a 260 CUP en Q’Barbaridad. Resérvalo en línea y recógelo en la tienda.');
  });

  it('cut a long description at a word, never mid-word', () => {
    const long = 'Jabón de tocador suave '.repeat(12);
    const text = seoDescription({ name: 'Jabón', description: long, price: cents(1000), shopName });
    expect(text.length).toBeLessThanOrEqual(SEO_DESCRIPTION_MAX);
    expect(text).toMatch(/[a-záéíóúñ]…$/);
    expect(long.startsWith(text.slice(0, -1))).toBe(true);
  });
});
