import { useLayoutEffect, useRef } from 'react';

/**
 * For a control that replaces itself (the «Añadir» button becoming the stepper and back). Call
 * `expect(part)` before a change the customer made; after that render:
 * - the new control opens from the middle (`data-swap` on `ref` runs `animate-swap` on its child),
 *   but only for changes the customer made, never for the basket loading on hydration;
 * - if focus was inside the control, the element marked `data-part={part}` receives it.
 * Runs before paint, so the new control never flashes in its final state first.
 */
export function useFocusSwap<T extends HTMLElement>(key: unknown) {
  const ref = useRef<T>(null);
  const pending = useRef<string | null>(null);

  useLayoutEffect(() => {
    const part = pending.current;
    pending.current = null;
    const root = ref.current;
    if (!part || !root) return;
    root.dataset.swap = '';
    const active = document.activeElement;
    if (active !== document.body && !root.contains(active)) return;
    root.querySelector<HTMLElement>(`[data-part="${part}"]`)?.focus();
    // `key` is the trigger, not an input: the work runs only once the control has swapped.
    // oxlint-disable-next-line react/exhaustive-effect-dependencies
  }, [key]);

  return {
    ref,
    expect: (part: string) => {
      pending.current = part;
    },
  };
}
