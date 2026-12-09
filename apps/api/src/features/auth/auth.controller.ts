import { LoginChallengeRequest, LoginRequest, type Me } from '@qb/contracts';
import { Hono } from 'hono';
import type { AppEnv } from '../../env';
import { clientIp, parseBody } from '../../lib/request';
import { services } from '../../services';
import { clearSessionCookie, readSessionCookie, writeSessionCookie } from './session.cookie';
import { requireSession } from './session.middleware';

/** `/auth`: the ERP's sign-in. HTTP only; the rules live in `auth.service`. */
export const authController = new Hono<AppEnv>()
  .post('/challenge', async (c) => {
    const { username } = await parseBody(c, LoginChallengeRequest);
    return c.json(await services(c.env).auth.challenge(username));
  })

  .post('/login', async (c) => {
    const request = await parseBody(c, LoginRequest);
    const { me, token } = await services(c.env).auth.login(request, clientIp(c));
    writeSessionCookie(c, token);
    return c.json(me);
  })

  .post('/logout', async (c) => {
    const token = readSessionCookie(c);
    if (token) await services(c.env).auth.logout(token);
    clearSessionCookie(c);
    return c.body(null, 204);
  })

  .get('/me', requireSession, (c) => {
    const { id, username, displayName, role } = c.get('user');
    const me: Me = { id, username, displayName, role };
    return c.json(me);
  });
