import { LOGIN_ITERATIONS, type Me } from '@qb/contracts';
import { fromBase64, hmac, randomToken, sameText, sha256 } from '../../lib/crypto';
import { AppError } from '../../lib/errors';
import { uuidv7 } from '../../lib/uuid';
import {
  FAILED_LOGINS_PER_IP,
  FAILED_LOGINS_PER_USER,
  SESSION_LIFETIME_MS,
  SESSION_TOUCH_INTERVAL_MS,
} from './auth.constants';
import type { AuthService, AuthServiceDependencies } from './auth.service';

const normaliseUsername = (username: string) => username.trim().toLowerCase();

export function createAuthService({
  users,
  limiter,
  pepper,
  clock,
}: AuthServiceDependencies): AuthService {
  return {
    async challenge(username) {
      const name = normaliseUsername(username);
      const user = await users.findUserByUsername(name);
      if (user) return { salt: user.passwordSalt, iterations: user.iterations };
      const decoySalt = (await hmac(pepper, `salt:${name}`)).slice(0, 24);
      return { salt: decoySalt, iterations: LOGIN_ITERATIONS };
    },

    async login(request, ip) {
      const now = clock();
      const username = normaliseUsername(request.username);
      const userKey = `user:${username}`;
      const limits = { [userKey]: FAILED_LOGINS_PER_USER, [`ip:${ip}`]: FAILED_LOGINS_PER_IP };
      await limiter.assertAllowed(limits, now);

      const user = await users.findUserByUsername(username);
      const presented = await hmac(pepper, fromBase64(request.key));
      // Compared even for an unknown user, so timing does not tell the two apart.
      const matches = sameText(presented, user?.passwordHash ?? presented.replace(/./g, '0'));
      if (!user || !matches || user.disabledAt !== null) {
        await limiter.recordFailure(Object.keys(limits), now);
        throw new AppError('wrong_credentials');
      }

      const token = randomToken();
      await users.saveDevice(request.deviceId, request.deviceLabel, now);
      await Promise.all([
        limiter.clear(userKey),
        users.createSession({
          id: uuidv7(now),
          tokenHash: await sha256(token),
          userId: user.id,
          deviceId: request.deviceId,
          createdAt: now,
          expiresAt: now + SESSION_LIFETIME_MS,
          lastSeenAt: now,
        }),
      ]);
      const me: Me = {
        id: user.id,
        username: user.username,
        displayName: user.displayName,
        role: user.role,
      };
      return { me, token };
    },

    async logout(token) {
      await users.revokeSession(await sha256(token), clock());
    },

    async authenticate(token) {
      const now = clock();
      const session = await users.findLiveSession(await sha256(token), now);
      if (!session) return undefined;
      if (now - session.lastSeenAt > SESSION_TOUCH_INTERVAL_MS) {
        await users.extendSession(session.sessionId, now, now + SESSION_LIFETIME_MS);
      }
      const { lastSeenAt: _, ...user } = session;
      return user;
    },
  };
}
