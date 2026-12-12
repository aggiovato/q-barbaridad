import { createStore } from './external-store';

/** A short notice after an action; with `undo`, what puts things back as they were. */
export interface Notice {
  id: number;
  message: string;
  undo?: () => unknown;
}

const notices = createStore<Notice | undefined>(undefined);
let nextId = 0;

/**
 * Shows a notice, replacing the one on screen. It lives in the shell, so it outlives the screen
 * that raised it: a save that returns to a list is confirmed there.
 */
export const notify = (message: string, undo?: () => unknown) =>
  notices.set({ id: ++nextId, message, undo });

export const dismissNotice = () => notices.set(undefined);

/** Runs the notice's undo and closes it. */
export async function undoNotice() {
  const undo = notices.get()?.undo;
  notices.set(undefined);
  await undo?.();
}

/** The notice on screen, if any. */
export const useNotice = notices.use;

/**
 * How many modal dialogs are open. A modal sits in the browser's top layer, above and inert to
 * the page's notice, so while one is open the dialog shows the notice inside itself instead.
 */
const modals = createStore(0);
export const modalOpened = () => modals.set(modals.get() + 1);
export const modalClosed = () => modals.set(Math.max(0, modals.get() - 1));
export const useModalOpen = () => modals.use() > 0;
