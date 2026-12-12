import { createStore } from '../../lib/external-store';
import { SyncPhase, type SyncState } from './sync.types';

/** Syncing's state for the shell. */
const store = createStore<SyncState>({ phase: SyncPhase.Idle, lastSyncAt: undefined });

export const setSyncState = (next: Partial<SyncState>) => store.set({ ...store.get(), ...next });

export const getSyncState = store.get;

export const useSyncState = store.use;
