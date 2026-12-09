import type { MiddlewareHandler } from 'hono';
import type { AppEnv } from '../../env';
import { AppError } from '../../lib/errors';
import { services } from '../../services';
import { readSessionCookie } from './session.cookie';

/** Lets a request through only with a live session, and sets the signed-in user as `user`. */
export const requireSession: MiddlewareHandler<AppEnv> = async (c, next) => {
  const token = readSessionCookie(c);
  const user = token && (await services(c.env).auth.authenticate(token));
  if (!user) throw new AppError('signed_out');
  c.set('user', user);
  await next();
};
