import { describe, expect, it } from 'vitest';
import { cents } from '../money/money';
import { activeOfferPrice, isOfferPercent, offerPriceFor, percentOf } from './offer';

describe('offers', () => {
  it('take a whole percent off the price, rounded to the nearest peso', () => {
    expect(offerPriceFor(cents(13500), 10)).toBe(cents(12200));
    expect(offerPriceFor(cents(26000), 25)).toBe(cents(19500));
    expect(offerPriceFor(cents(4000), 15)).toBe(cents(3400));
  });

  it('accept 1 to 90 % only, whole', () => {
    expect(isOfferPercent(1)).toBe(true);
    expect(isOfferPercent(90)).toBe(true);
    for (const bad of [0, 91, 12.5, -5]) expect(isOfferPercent(bad)).toBe(false);
    expect(() => offerPriceFor(cents(1000), 0)).toThrow();
  });

  it('price the offer only while it is on, and keep the percent when it is off', () => {
    expect(activeOfferPrice(cents(13500), { active: true, percent: 10 })).toBe(cents(12200));
    expect(activeOfferPrice(cents(13500), { active: false, percent: 10 })).toBeNull();
    expect(activeOfferPrice(cents(13500), { active: true, percent: null })).toBeNull();
  });

  it('read an older offer price as its percent', () => {
    expect(percentOf(cents(135000), cents(120000))).toBe(11);
    expect(percentOf(cents(1000), cents(1000))).toBeNull();
    expect(percentOf(cents(1000), cents(1))).toBe(90);
  });
});
