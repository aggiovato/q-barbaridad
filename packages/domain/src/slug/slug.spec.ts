import { describe, expect, it } from 'vitest';
import { freeSlug, isSlug, slugify } from './slug';

describe('slugs', () => {
  it('keep letters and digits, drop accents and join words with hyphens', () => {
    expect(slugify('Café molido 250 g')).toBe('cafe-molido-250-g');
    expect(slugify('  Jabón ¡de baño!  ')).toBe('jabon-de-bano');
    expect(slugify('¿?')).toBe('producto');
  });

  it('number a slug that is taken', () => {
    expect(freeSlug('arroz', new Set())).toBe('arroz');
    expect(freeSlug('arroz', new Set(['arroz', 'arroz-2']))).toBe('arroz-3');
  });

  it('accept only slugs the store can use as typed', () => {
    expect(isSlug('arroz-1-lb')).toBe(true);
    for (const bad of [
      '',
      'Arroz',
      'arroz--1',
      '-arroz',
      'arroz-',
      'café',
      'a b',
      'a'.repeat(61),
    ]) {
      expect(isSlug(bad)).toBe(false);
    }
  });
});
