import { z } from 'zod';
import { Id, Role } from './primitives';

/**
 * Sign-in for the ERP. The device derives a key with PBKDF2 (the salt and iterations come from the
 * challenge) so the password never leaves it; the server compares an HMAC of that key with its
 * secret pepper. The session is an HttpOnly cookie.
 */
/** PBKDF2-SHA256 with at least this many iterations (OWASP's 2023 figure). */
export const LOGIN_ITERATIONS = 600_000;

const toBase64 = (bytes: ArrayBuffer) => btoa(String.fromCharCode(...new Uint8Array(bytes)));
const fromBase64 = (text: string) => Uint8Array.from(atob(text), (char) => char.charCodeAt(0));

/**
 * The key a device sends instead of the password: PBKDF2-SHA256 of the password with the user's
 * salt, 256 bits, base64. Web Crypto, so the ERP, the API's tests and the scripts derive it alike.
 */
export async function deriveLoginKey(
  password: string,
  challenge: { salt: string; iterations: number },
): Promise<string> {
  const material = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(password.normalize('NFC')),
    'PBKDF2',
    false,
    ['deriveBits'],
  );
  const bits = await crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      hash: 'SHA-256',
      salt: fromBase64(challenge.salt),
      iterations: challenge.iterations,
    },
    material,
    256,
  );
  return toBase64(bits);
}

export const LoginChallengeRequest = z.object({ username: z.string().trim().min(1).max(64) });

export const LoginChallenge = z.object({
  salt: z.base64(),
  iterations: z.int().min(LOGIN_ITERATIONS),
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

export type LoginChallenge = z.infer<typeof LoginChallenge>;
export type LoginRequest = z.infer<typeof LoginRequest>;
export type Me = z.infer<typeof Me>;
