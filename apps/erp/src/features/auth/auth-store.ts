import type { Me } from '@qb/contracts';
import { readMeta } from '../../db/database';
import { createStore } from '../../lib/external-store';
import type { Session } from './auth.types';

/** The session for the whole app. */
const store = createStore<Session>({ status: 'loading' });
const set = store.set;

export const getSession = store.get;

export const useSession = store.use;

/** Reads who signed in on this device: the app opens offline with the stored session. */
export async function loadSession() {
  const me = await readMeta('session');
  set(me ? { status: 'signed_in', me } : { status: 'signed_out' });
}

export const sessionStarted = (me: Me) => set({ status: 'signed_in', me });

export const sessionEnded = () => set({ status: 'signed_out' });

/** The server no longer accepts the session; the device keeps its data until someone signs in. */
export function expireSession() {
  const session = store.get();
  if (session.status === 'signed_in') set({ status: 'expired', me: session.me });
}

/** Who is signed in, or undefined while nobody is (loading, signed out, expired). */
export function useMe() {
  const session = useSession();
  return session.status === 'signed_in' ? session.me : undefined;
}
