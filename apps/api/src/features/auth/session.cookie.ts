import type { Context } from 'hono';
import { deleteCookie, getCookie, setCookie } from 'hono/cookie';
import { SESSION_COOKIE, SESSION_LIFETIME_MS } from './auth.constants';

/** The session token travels only in this cookie: HttpOnly (no script reads it), Secure, same-site. */
export const readSessionCookie = (c: Context) => getCookie(c, SESSION_COOKIE);

export const writeSessionCookie = (c: Context, token: string) =>
  setCookie(c, SESSION_COOKIE, token, {
    httpOnly: true,
    secure: true,
    sameSite: 'Strict',
    path: '/',
    maxAge: SESSION_LIFETIME_MS / 1000,
  });

export const clearSessionCookie = (c: Context) =>
  deleteCookie(c, SESSION_COOKIE, { path: '/', secure: true });
