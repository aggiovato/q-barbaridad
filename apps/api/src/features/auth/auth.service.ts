import type { LoginChallenge, LoginRequest } from '@qb/contracts';
import type { Clock } from '../../lib/clock';
import type { RateLimiter } from '../../lib/rate-limit/rate-limiter';
import type { AuthRepository } from './auth.repository';
import type { LoginResult, SessionUser } from './auth.types';

/**
 * Signing in to the ERP. The device derives a key from the password (PBKDF2 with the salt and
 * iterations from `challenge`); the service keeps only HMAC(pepper, key), so neither the password
 * nor anything that verifies it without the pepper is stored. A session is an opaque random token;
 * only its hash is stored.
 */
export interface AuthService {
  /**
   * The salt and iterations to derive the key with. An unknown username gets a stable salt made
   * from the pepper, so the answer does not reveal which usernames exist.
   */
  challenge(username: string): Promise<LoginChallenge>;
  login(request: LoginRequest, ip: string): Promise<LoginResult>;
  logout(token: string): Promise<void>;
  authenticate(token: string): Promise<SessionUser | undefined>;
}

export interface AuthServiceDependencies {
  users: AuthRepository;
  limiter: RateLimiter;
  /** HMAC key for stored passwords (the `PEPPER` secret). */
  pepper: string;
  clock: Clock;
}
