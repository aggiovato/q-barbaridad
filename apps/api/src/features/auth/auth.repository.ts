import type { LiveSession, NewSession, UserRecord } from './auth.types';

/** Users, the devices they sign in from and their sessions. */
export interface AuthRepository {
  findUserByUsername(username: string): Promise<UserRecord | undefined>;
  saveDevice(id: string, label: string, now: number): Promise<void>;
  createSession(session: NewSession): Promise<void>;
  revokeSession(tokenHash: string, now: number): Promise<void>;
  findLiveSession(tokenHash: string, now: number): Promise<LiveSession | undefined>;
  extendSession(sessionId: string, now: number, expiresAt: number): Promise<void>;
}
