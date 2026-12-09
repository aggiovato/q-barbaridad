import { describe, expect, it } from 'vitest';
import { plural } from './plural';

describe('plural', () => {
  it('picks the noun by Spanish plural rules', () => {
    expect(plural(0, 'artículo', 'artículos')).toBe('0 artículos');
    expect(plural(1, 'artículo', 'artículos')).toBe('1 artículo');
    expect(plural(2, 'artículo', 'artículos')).toBe('2 artículos');
  });
});
