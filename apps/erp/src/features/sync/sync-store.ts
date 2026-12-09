import { useSyncExternalStore } from 'react';
import { SyncPhase, type SyncState } from './sync.types';

/** Syncing's state for the shell: a module store read with `useSyncExternalStore`, no provider. */
let state: SyncState = { phase: SyncPhase.Idle, lastSyncAt: undefined };
const listeners = new Set<() => void>();

export function setSyncState(next: Partial<SyncState>) {
  state = { ...state, ...next };
  listeners.forEach((listener) => listener());
}

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

export const getSyncState = () => state;

export const useSyncState = () => useSyncExternalStore(subscribe, getSyncState);
