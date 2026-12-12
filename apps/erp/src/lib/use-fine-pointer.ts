import { useSyncExternalStore } from 'react';

const FINE = '(pointer: fine)';

function subscribe(listener: () => void) {
  const query = matchMedia(FINE);
  query.addEventListener('change', listener);
  return () => query.removeEventListener('change', listener);
}

/** Whether the main pointer is a mouse or trackpad (so a keyboard is likely at hand). */
export const useFinePointer = () =>
  useSyncExternalStore(
    subscribe,
    () => matchMedia(FINE).matches,
    () => true,
  );
