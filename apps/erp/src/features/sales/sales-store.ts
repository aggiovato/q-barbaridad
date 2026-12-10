import { useSyncExternalStore } from 'react';
import type { TicketLine } from '../../db/db.types';
import { restoreTicket } from './actions/ticket';

/** A short notice at the counter; with `undo`, the ticket lines it can bring back. */
export interface SalesNotice {
  id: number;
  message: string;
  undo?: readonly TicketLine[];
}

let notice: SalesNotice | undefined;
let nextId = 0;
const listeners = new Set<() => void>();

function set(next: SalesNotice | undefined) {
  notice = next;
  for (const listener of listeners) listener();
}

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

/** Shows a notice, replacing the one on screen. */
export const notify = (message: string, undo?: readonly TicketLine[]) =>
  set({ id: ++nextId, message, undo });

export const dismissNotice = () => set(undefined);

/** Brings the notice's lines back and closes it. */
export async function undoNotice() {
  const lines = notice?.undo;
  set(undefined);
  if (lines) await restoreTicket(lines);
}

/** The notice on screen, if any. */
export const useSalesNotice = () =>
  useSyncExternalStore(
    subscribe,
    () => notice,
    () => undefined,
  );
