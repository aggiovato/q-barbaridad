import type { Me } from '@qb/contracts';

/** Who is using this device. */
export type Session =
  /** Reading the stored session at start. */
  | { status: 'loading' }
  | { status: 'signed_out' }
  | { status: 'signed_in'; me: Me }
  /**
   * The server ended the session (it expired or was revoked). The device's data stays: signing in
   * again as the same person picks up where they were, pending changes included.
   */
  | { status: 'expired'; me: Me };

/** Why a sign-in did not go through; the login screen words each one. */
export type SignInFailure =
  | { reason: 'wrong_credentials' }
  | { reason: 'too_many_attempts' }
  | { reason: 'offline' }
  /** Someone else's changes wait on this device: they must sign in and send them first. */
  | { reason: 'pending_from_other'; name: string; pending: number }
  | { reason: 'failed' };

export type SignInResult = { ok: true } | ({ ok: false } & SignInFailure);

/** Signing out empties the device, so it waits until nothing is left to send. */
export type SignOutResult = { ok: true } | { ok: false; pending: number };

/** How each role is named in the app. */
export const ROLE_LABEL = { owner: 'Dueño', staff: 'Dependiente' } as const;
