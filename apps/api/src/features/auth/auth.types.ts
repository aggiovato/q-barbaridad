import type { Me } from '@qb/contracts';
import type { sessions, users } from '@qb/db';
import type { Role } from '@qb/domain';

/** A user as stored: credentials included, so it never leaves the service. */
export type UserRecord = typeof users.$inferSelect;

export type NewSession = typeof sessions.$inferInsert;

/** The signed-in user a request carries once its session is checked. */
export interface SessionUser {
  id: string;
  username: string;
  displayName: string;
  role: Role;
  sessionId: string;
  deviceId: string;
}

/** A live session with its user, as the repository finds it. */
export interface LiveSession extends SessionUser {
  lastSeenAt: number;
}

/** What a successful sign-in gives the controller: who signed in, and the token for the cookie. */
export interface LoginResult {
  me: Me;
  token: string;
}
