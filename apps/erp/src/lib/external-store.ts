import { useSyncExternalStore } from 'react';

/**
 * A module-level store read with `useSyncExternalStore`: no provider, and a component re-renders
 * only when the value changes. The app's session, sync state and notices are each one.
 */
export function createStore<T>(initial: T) {
  let value = initial;
  const listeners = new Set<() => void>();
  const get = () => value;
  const set = (next: T) => {
    value = next;
    for (const listener of listeners) listener();
  };
  const subscribe = (listener: () => void) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
  };
  const use = () => useSyncExternalStore(subscribe, get, get);
  return { get, set, use };
}
