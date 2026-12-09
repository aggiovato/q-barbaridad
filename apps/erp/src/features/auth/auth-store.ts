import { useSyncExternalStore } from 'react';
import type { Me } from '@qb/contracts';
import { readMeta } from '../../db/database';
import type { Session } from './auth.types';

/** The session for the whole app: a module store read with `useSyncExternalStore`, no provider. */
let session: Session = { status: 'loading' };
const listeners = new Set<() => void>();

function set(next: Session) {
  session = next;
  listeners.forEach((listener) => listener());
}

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

export const getSession = () => session;

export const useSession = () => useSyncExternalStore(subscribe, getSession);

/** Reads who signed in on this device: the app opens offline with the stored session. */
export async function loadSession() {
  const me = await readMeta('session');
  set(me ? { status: 'signed_in', me } : { status: 'signed_out' });
}

export const sessionStarted = (me: Me) => set({ status: 'signed_in', me });

export const sessionEnded = () => set({ status: 'signed_out' });

/** The server no longer accepts the session; the device keeps its data until someone signs in. */
export function expireSession() {
  if (session.status === 'signed_in') set({ status: 'expired', me: session.me });
}
