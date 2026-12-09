import type { SessionUser } from './features/auth/auth.types';

/** The Worker's bindings: those in wrangler.jsonc (generated into Env) plus its secrets. */
export type Bindings = Env & {
  /** HMAC key for stored passwords; a leaked database alone cannot be brute-forced without it. */
  PEPPER: string;
};

export type AppEnv = { Bindings: Bindings; Variables: { user: SessionUser } };
