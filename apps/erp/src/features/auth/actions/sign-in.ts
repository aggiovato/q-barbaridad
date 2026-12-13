import { readMeta, unsentCount, wipeLocalData, writeMeta } from '../../../db/database';
import { ApiError, OfflineError } from '../../../lib/api';
import { deviceId, deviceLabel } from '../../../lib/device';
import { logIn } from '../api/auth.api';
import { sessionStarted } from '../auth-store';
import type { SignInResult } from '../auth.types';

/**
 * Signs someone in on this device. The same person again (after an expired session) keeps the
 * device's data and pending changes. Someone else gets an empty copy, filled by the first sync;
 * unless the previous person left changes unsent: those are theirs, so they must send them first.
 */
export async function signIn(username: string, password: string): Promise<SignInResult> {
  let me;
  try {
    me = await logIn({ username, password, deviceId: deviceId(), deviceLabel: deviceLabel() });
  } catch (error) {
    if (error instanceof OfflineError) return { ok: false, reason: 'offline' };
    if (error instanceof ApiError && error.code === 'wrong_credentials') {
      return { ok: false, reason: 'wrong_credentials' };
    }
    if (error instanceof ApiError && error.code === 'too_many_attempts') {
      return { ok: false, reason: 'too_many_attempts' };
    }
    console.error(error);
    return { ok: false, reason: 'failed' };
  }

  const previous = await readMeta('session');
  if (previous && previous.id !== me.id) {
    const pending = await unsentCount();
    if (pending > 0)
      return { ok: false, reason: 'pending_from_other', name: previous.displayName, pending };
    await wipeLocalData();
  }
  await writeMeta('session', me);
  sessionStarted(me);
  return { ok: true };
}
