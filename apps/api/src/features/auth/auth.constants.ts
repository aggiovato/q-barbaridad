/** A session lasts 30 days from its last use: the shop's device stays signed in. */
export const SESSION_LIFETIME_MS = 30 * 24 * 60 * 60_000;

/** A session's use is written at most hourly, to spare D1 writes. */
export const SESSION_TOUCH_INTERVAL_MS = 60 * 60_000;

/** The session cookie's name. */
export const SESSION_COOKIE = 'qb_session';

/** Failed sign-ins allowed per 15 minutes for one username. */
export const FAILED_LOGINS_PER_USER = 5;

/** …and from one IP, higher because the shop's devices share one connection. */
export const FAILED_LOGINS_PER_IP = 30;
