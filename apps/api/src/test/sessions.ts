import type { Role } from '@qb/domain';
import { SESSION_COOKIE } from '../features/auth/auth.constants';
import { sha256 } from '../lib/crypto';
import type { Api } from './harness';

/** The ERP's origin, which `/auth` and `/sync` require. */
export const ERP_ORIGIN = 'http://localhost:5174';

/** People and devices for the sync specs: the owner and an assistant, each on their own phone. */
export const OWNER = {
  user: '019afb3c-0000-7000-8000-0000000000a1',
  device: '019afb3c-0000-7000-8000-0000000000d1',
  session: '019afb3c-0000-7000-8000-0000000000e1',
};
export const STAFF = {
  user: '019afb3c-0000-7000-8000-0000000000a2',
  device: '019afb3c-0000-7000-8000-0000000000d2',
  session: '019afb3c-0000-7000-8000-0000000000e2',
};

/**
 * Signs someone in by writing their session straight into the database, as a sign-in would:
 * the auth spec covers the sign-in itself, and the password derivation is slow on purpose.
 * Returns the headers a request from their device carries.
 */
export async function signIn(api: Api, role: Role) {
  const who = role === 'owner' ? OWNER : STAFF;
  const token = `token-${role}`;
  const now = Date.now();
  await api.db.batch([
    api.db
      .prepare(
        `INSERT INTO users (id, username, display_name, role, password_hash, password_salt, iterations, created_at)
         VALUES (?, ?, ?, ?, 'x', 'x', 1, 0)`,
      )
      .bind(who.user, role, role === 'owner' ? 'Dueño' : 'Dependiente', role),
    api.db
      .prepare('INSERT INTO devices (id, label, first_seen_at) VALUES (?, ?, 0)')
      .bind(who.device, role === 'owner' ? 'Móvil del dueño' : 'Mostrador'),
    api.db
      .prepare(
        `INSERT INTO sessions (id, token_hash, user_id, device_id, created_at, expires_at, last_seen_at)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
      )
      .bind(who.session, await sha256(token), who.user, who.device, now, now + 86_400_000, now),
  ]);
  return { Cookie: `${SESSION_COOKIE}=${token}`, Origin: ERP_ORIGIN };
}
