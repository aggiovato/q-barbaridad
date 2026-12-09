import { devices, sessions, users } from '@qb/db';
import { and, eq, gt, isNull } from 'drizzle-orm';
import type { Database } from '../../lib/db';
import type { AuthRepository } from './auth.repository';

export function createD1AuthRepository(db: Database): AuthRepository {
  return {
    async findUserByUsername(username) {
      const [user] = await db.select().from(users).where(eq(users.username, username));
      return user;
    },

    async saveDevice(id, label, now) {
      await db
        .insert(devices)
        .values({ id, label, firstSeenAt: now })
        .onConflictDoUpdate({ target: devices.id, set: { label } });
    },

    async createSession(session) {
      await db.insert(sessions).values(session);
    },

    async revokeSession(tokenHash, now) {
      await db.update(sessions).set({ revokedAt: now }).where(eq(sessions.tokenHash, tokenHash));
    },

    async findLiveSession(tokenHash, now) {
      const [row] = await db
        .select({
          sessionId: sessions.id,
          deviceId: sessions.deviceId,
          lastSeenAt: sessions.lastSeenAt,
          id: users.id,
          username: users.username,
          displayName: users.displayName,
          role: users.role,
        })
        .from(sessions)
        .innerJoin(users, eq(users.id, sessions.userId))
        .where(
          and(
            eq(sessions.tokenHash, tokenHash),
            isNull(sessions.revokedAt),
            gt(sessions.expiresAt, now),
            isNull(users.disabledAt),
          ),
        );
      return row;
    },

    async extendSession(sessionId, now, expiresAt) {
      await db
        .update(sessions)
        .set({ lastSeenAt: now, expiresAt })
        .where(eq(sessions.id, sessionId));
    },
  };
}
