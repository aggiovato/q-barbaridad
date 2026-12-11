import { useSyncExternalStore } from 'react';

/** A short notice after an action; with `undo`, what puts things back as they were. */
export interface Notice {
  id: number;
  message: string;
  undo?: () => unknown;
}

let notice: Notice | undefined;
let nextId = 0;
const listeners = new Set<() => void>();

function set(next: Notice | undefined) {
  notice = next;
  for (const listener of listeners) listener();
}

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

/**
 * Shows a notice, replacing the one on screen. It outlives the screen that raised it, so a save
 * that returns to a list is confirmed there.
 */
export const notify = (message: string, undo?: () => unknown) =>
  set({ id: ++nextId, message, undo });

export const dismissNotice = () => set(undefined);

/** Runs the notice's undo and closes it. */
export async function undoNotice() {
  const undo = notice?.undo;
  set(undefined);
  await undo?.();
}

/** The notice on screen, if any. */
export const useNotice = () =>
  useSyncExternalStore(
    subscribe,
    () => notice,
    () => undefined,
  );
