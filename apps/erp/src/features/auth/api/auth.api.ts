import { deriveLoginKey, LoginChallenge, Me } from '@qb/contracts';
import { apiFetch } from '../../../lib/api';

/**
 * Signs in without the password leaving the device: the server gives the salt, the device derives
 * the key (PBKDF2, slow on purpose) and sends only that. Opens the session cookie.
 */
export async function logIn(input: {
  username: string;
  password: string;
  deviceId: string;
  deviceLabel: string;
}): Promise<Me> {
  const challenge = LoginChallenge.parse(
    await apiFetch('/auth/challenge', { json: { username: input.username } }),
  );
  const key = await deriveLoginKey(input.password, challenge);
  const reply = await apiFetch('/auth/login', {
    json: {
      username: input.username,
      key,
      deviceId: input.deviceId,
      deviceLabel: input.deviceLabel,
    },
  });
  return Me.parse(reply);
}

/** Closes the session on the server. */
export const logOut = () => apiFetch('/auth/logout', { method: 'POST' });
