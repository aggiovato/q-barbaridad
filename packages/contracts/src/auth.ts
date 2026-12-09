import { z } from 'zod';
import { Id, Role } from './primitives';

/**
 * Sign-in for the ERP. The device derives a key with PBKDF2 (the salt and iterations come from the
 * challenge) so the password never leaves it; the server compares an HMAC of that key with its
 * secret pepper. The session is an HttpOnly cookie.
 */
export const LoginChallengeRequest = z.object({ username: z.string().trim().min(1).max(64) });

export const LoginChallenge = z.object({
  salt: z.base64(),
  iterations: z.int().min(600_000),
});

export const LoginRequest = z.object({
  username: z.string().trim().min(1).max(64),
  /** The PBKDF2-SHA256 key, base64. */
  key: z.base64(),
  deviceId: Id,
  deviceLabel: z.string().trim().min(1).max(80),
});

export const Me = z.object({
  id: Id,
  username: z.string(),
  displayName: z.string(),
  role: Role,
});

export type LoginRequest = z.infer<typeof LoginRequest>;
export type Me = z.infer<typeof Me>;
