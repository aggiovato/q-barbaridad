/** Where syncing stands, as the shell shows it. */
export const SyncPhase = {
  /** Up to date as of `lastSyncAt`, or nothing tried yet. */
  Idle: 'idle',
  Syncing: 'syncing',
  /** The server could not be reached: everything keeps working, and it retries on its own. */
  Offline: 'offline',
  /** The session ended (signed out elsewhere, or expired): signing in again resumes. */
  SignedOut: 'signed_out',
  /** The server answered with an error; it retries on its own. */
  Failed: 'failed',
} as const;
export type SyncPhase = (typeof SyncPhase)[keyof typeof SyncPhase];

export interface SyncState {
  phase: SyncPhase;
  /** When the last sync finished (ms), on this device. */
  lastSyncAt: number | undefined;
}
