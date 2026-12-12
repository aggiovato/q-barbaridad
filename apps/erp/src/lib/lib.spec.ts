import { cents, qty, units } from '@qb/domain';
import { describe, expect, it, vi } from 'vitest';
import { product } from '../test/fixtures';
import { createStore } from './external-store';
import { formatAmountInput, formatPrice } from './money';
import { dismissNotice, modalClosed, modalOpened, notify, undoNotice } from './notice';
import { queryWords, searchText, sellingPrice } from './product';
import { availableText, leftText, stockNote, stockText } from './stock';
import { fold } from './text';

describe('money', () => {
  it('writes prices as the shop does, and amounts as a field reads them back', () => {
    expect(formatPrice(cents(187000))).toBe('1.870 CUP');
    expect(formatPrice(cents(19550))).toBe('195,50 CUP');
    expect(formatAmountInput(cents(19550))).toBe('195,50');
    expect(formatAmountInput(cents(26000))).toBe('260');
  });
});

describe('products', () => {
  it('charge the offer while one runs, and search by folded name and codes', () => {
    const coffee = product({
      name: 'Café molido',
      sku: 'CAF-250',
      price: 135000,
      offerPrice: 120000,
    });
    expect(sellingPrice(coffee)).toBe(120000);
    expect(searchText(coffee)).toEqual({ name: 'cafe molido', code: 'caf-250 arroz' });
    expect(queryWords('  Café  MOLIDO ')).toEqual(['cafe', 'molido']);
    expect(queryWords('   ')).toEqual([]);
    expect(fold('Jabón ÑAME')).toBe('jabon name');
  });
});

describe('stock words', () => {
  it('say how much is left only when it is little, and «Agotado» when nothing is', () => {
    const left = (onHand: number, reserved = 0) => product({ unit: 'u', onHand, reserved });
    expect(stockNote(left(40000))).toBeUndefined();
    expect(stockText(left(40000))).toBeUndefined();
    expect(availableText(left(40000))).toBe('40 u');
    expect(stockText(left(3000))).toBe('Quedan 3 u');
    expect(leftText(units(1), 'u')).toBe('Queda 1 u');
    expect(leftText(qty(1500), 'lb')).toBe('Quedan 1,5 lb');
    // What online orders hold is not for sale.
    expect(stockText(left(2000, 2000))).toBe('Agotado');
    expect(availableText(left(-1000))).toBe('Agotado');
  });
});

describe('a module store', () => {
  it('holds a value and tells its readers when it changes', () => {
    const store = createStore(1);
    expect(store.get()).toBe(1);
    store.set(2);
    expect(store.get()).toBe(2);
  });
});

describe('notices', () => {
  it('run their undo once and close', async () => {
    const undo = vi.fn();
    notify('Quitaste Arroz', undo);
    await undoNotice();
    await undoNotice();
    expect(undo).toHaveBeenCalledOnce();
    notify('Sin deshacer');
    dismissNotice();
    await undoNotice();
    expect(undo).toHaveBeenCalledOnce();
  });

  it('count open dialogs without going below none', () => {
    modalOpened();
    modalClosed();
    modalClosed();
    modalOpened();
    modalClosed();
  });
});
