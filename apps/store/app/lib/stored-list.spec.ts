import { beforeEach, describe, expect, it } from 'vitest';
import { storedList } from './stored-list';

const isName = (value: unknown): value is { name: string } =>
  typeof value === 'object' &&
  value !== null &&
  typeof (value as { name?: unknown }).name === 'string';

describe('storedList', () => {
  const store = new Map<string, string>();
  beforeEach(() => {
    store.clear();
    globalThis.localStorage = {
      getItem: (key: string) => store.get(key) ?? null,
      setItem: (key: string, value: string) => void store.set(key, value),
    } as Storage;
  });

  it('drops entries of the wrong shape and unreadable JSON', () => {
    const list = storedList('k', isName);
    store.set('k', JSON.stringify([{ name: 'a' }, null, { name: 2 }, 'x']));
    expect(list.read()).toEqual([{ name: 'a' }]);
    store.set('k', '{not json');
    expect(list.read()).toEqual([]);
  });

  it('returns the same snapshot until the stored text changes', () => {
    const list = storedList('k', isName);
    list.write([{ name: 'a' }]);
    const first = list.read();
    expect(list.read()).toBe(first);
    list.write([{ name: 'b' }]);
    expect(list.read()).not.toBe(first);
  });
});
