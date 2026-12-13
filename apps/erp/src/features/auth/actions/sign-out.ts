import { unsentCount, wipeLocalData } from '../../../db/database';
import { logOut } from '../api/auth.api';
import { sessionEnded } from '../auth-store';
import type { SignOutResult } from '../auth.types';

/**
 * Signs out and empties the device: the shop's data does not stay on a phone nobody is signed in
 * to. Not while changes wait to be sent: they would be lost, so the caller says how many and asks
 * to sync first. Offline, the device still signs out; the server's session lapses on its own.
 */
export async function signOut(): Promise<SignOutResult> {
  const pending = await unsentCount();
  if (pending > 0) return { ok: false, pending };
  await logOut().catch(() => undefined);
  await wipeLocalData();
  sessionEnded();
  return { ok: true };
}
