import type { Context } from 'hono';
import type { z } from 'zod';
import { AppError } from './errors';

/** The request body parsed with its contract; a body that is not JSON is `invalid_json`. */
export async function parseBody<S extends z.ZodType>(
  c: Context,
  contract: S,
): Promise<z.output<S>> {
  const json: unknown = await c.req.json().catch(() => {
    throw new AppError('invalid_json');
  });
  return contract.parse(json);
}

/** The caller's address as Cloudflare sees it; the key for per-connection limits. */
export const clientIp = (c: Context) => c.req.header('CF-Connecting-IP') ?? 'unknown';
