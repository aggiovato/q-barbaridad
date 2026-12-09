#!/usr/bin/env node
/**
 * Prints the SQL that creates an ERP user, for the first owner before there is any screen to do it:
 *
 *   PEPPER=… pnpm --filter api user:hash <username> "<display name>" <owner|staff> | \
 *     pnpm --filter api exec wrangler d1 execute DB --remote --command "$(cat)"
 *
 * The password is read from stdin (never an argument, so it stays out of the shell history) and
 * the pepper from the environment. It derives the key exactly as the ERP will (PBKDF2-SHA256,
 * `deriveLoginKey` in @qb/contracts; a test keeps the two in step) and stores HMAC(pepper, key).
 */
import { createInterface } from 'node:readline/promises';

export const ITERATIONS = 600_000;

const toBase64 = (bytes) => Buffer.from(bytes).toString('base64');

export async function passwordHash(password, salt, iterations, pepper) {
  const material = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(password.normalize('NFC')),
    'PBKDF2',
    false,
    ['deriveBits'],
  );
  const key = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', hash: 'SHA-256', salt: Buffer.from(salt, 'base64'), iterations },
    material,
    256,
  );
  const hmacKey = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(pepper),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  );
  return toBase64(await crypto.subtle.sign('HMAC', hmacKey, key));
}

function uuidv7(now = Date.now()) {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  bytes.set(Buffer.from(now.toString(16).padStart(12, '0'), 'hex'), 0);
  bytes[6] = 0x70 | (bytes[6] & 0x0f);
  bytes[8] = 0x80 | (bytes[8] & 0x3f);
  const hex = Buffer.from(bytes).toString('hex');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

const quote = (text) => `'${text.replaceAll("'", "''")}'`;

if (import.meta.main) {
  const [username, displayName, role] = process.argv.slice(2);
  const pepper = process.env.PEPPER;
  if (!username || !displayName || !['owner', 'staff'].includes(role) || !pepper) {
    console.error('Usage: PEPPER=… hash-password.mjs <username> "<display name>" <owner|staff>');
    process.exit(1);
  }
  const lines = createInterface({ input: process.stdin, terminal: false });
  const password = (await lines[Symbol.asyncIterator]().next()).value ?? '';
  lines.close();
  if (password.length < 10) {
    console.error('The password needs at least 10 characters.');
    process.exit(1);
  }
  const salt = toBase64(crypto.getRandomValues(new Uint8Array(16)));
  const hash = await passwordHash(password, salt, ITERATIONS, pepper);
  console.log(
    `INSERT INTO users (id, username, display_name, role, password_hash, password_salt, iterations, created_at) VALUES (${[
      quote(uuidv7()),
      quote(username.toLowerCase()),
      quote(displayName),
      quote(role),
      quote(hash),
      quote(salt),
      ITERATIONS,
      Date.now(),
    ].join(', ')});`,
  );
}
