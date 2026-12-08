import { describe, expect, it } from 'vitest';
import { pageTitle } from './page-title';
import { formatPhone, isCubanMobile, normalizePhone } from './phone';
import { plural } from './plural';

describe('phone', () => {
  it.each(['51234567', '5123 4567', '5123-4567', '+53 5123 4567', '5351234567'])(
    'accepts the Cuban mobile %s',
    (phone) => expect(isCubanMobile(phone)).toBe(true),
  );

  it.each(['', '1234567', '41234567', '512345678', '+34 612 345 678', '5123456a'])(
    'rejects %j',
    (phone) => expect(isCubanMobile(phone)).toBe(false),
  );

  it('drops the spaces and dashes people group digits with', () => {
    expect(normalizePhone(' +53 5123-4567 ')).toBe('+5351234567');
  });

  it('shows a mobile as two groups of four, without the country code', () => {
    expect(formatPhone('51234567')).toBe('5123 4567');
    expect(formatPhone('+53 5123-4567')).toBe('5123 4567');
    expect(formatPhone('7 123 4567')).toBe('7 123 4567');
  });
});

describe('plural', () => {
  it('picks the noun by Spanish plural rules', () => {
    expect(plural(0, 'artículo', 'artículos')).toBe('0 artículos');
    expect(plural(1, 'artículo', 'artículos')).toBe('1 artículo');
    expect(plural(2, 'artículo', 'artículos')).toBe('2 artículos');
  });
});

describe('pageTitle', () => {
  it('names the page, then the shop', () => {
    expect(pageTitle('Mi cesta')).toBe('Mi cesta · Q’Barbaridad');
  });
});
