/**
 * A list kept in localStorage as JSON, shaped as an external store for `useSyncExternalStore`.
 * `read` returns the same array until the stored text changes (a stable snapshot), drops entries
 * that fail `isItem` (a corrupt value or a shape from an older version never reaches rendering),
 * and other tabs writing the key notify this one too.
 */
export interface StoredList<T> {
  read: () => T[];
  write: (items: T[]) => void;
  subscribe: (listener: () => void) => () => void;
}

export function storedList<T>(key: string, isItem: (value: unknown) => value is T): StoredList<T> {
  const listeners = new Set<() => void>();
  let cache: { raw: string | null; items: T[] } = { raw: null, items: [] };

  function read(): T[] {
    const raw = localStorage.getItem(key);
    if (raw === cache.raw) return cache.items;
    let items: T[] = [];
    try {
      const parsed: unknown = raw ? JSON.parse(raw) : [];
      if (Array.isArray(parsed)) items = parsed.filter(isItem);
    } catch {
      // Unreadable JSON is dropped; the customer starts again.
    }
    cache = { raw, items };
    return items;
  }

  function write(items: T[]) {
    localStorage.setItem(key, JSON.stringify(items));
    listeners.forEach((listener) => listener());
  }

  function subscribe(listener: () => void) {
    listeners.add(listener);
    const onStorage = (event: StorageEvent) => event.key === key && listener();
    window.addEventListener('storage', onStorage);
    return () => {
      listeners.delete(listener);
      window.removeEventListener('storage', onStorage);
    };
  }

  return { read, write, subscribe };
}
