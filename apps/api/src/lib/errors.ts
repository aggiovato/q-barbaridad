import { DomainError } from '@qb/domain';
import type { Context } from 'hono';
import { HTTPException } from 'hono/http-exception';
import { z } from 'zod';
import { ERROR_STATUS, type AppErrorCode } from './error-codes';

/** A refusal the API decides (not a broken domain rule): a code and extra fields for the client. */
export class AppError extends Error {
  readonly code: AppErrorCode;
  /** Sent beside the code: what is short, which option, when to retry. */
  readonly details: Record<string, unknown>;

  constructor(code: AppErrorCode, details: Record<string, unknown> = {}) {
    super(code);
    this.code = code;
    this.details = details;
  }
}

/**
 * Every error leaves as JSON `{ code, … }`: the apps branch on `code` and show their own copy.
 * A broken business rule is 422 and a malformed request 400; anything unexpected is logged and
 * answered as a bare 500, so no internals reach the client.
 */
export function errorResponse(error: Error, c: Context) {
  if (error instanceof AppError) {
    return c.json({ code: error.code, ...error.details }, ERROR_STATUS[error.code]);
  }
  if (error instanceof DomainError) return c.json({ code: error.code }, 422);
  if (error instanceof z.ZodError) {
    return c.json({ code: 'invalid_request', issues: z.flattenError(error).fieldErrors }, 400);
  }
  if (error instanceof HTTPException) return c.json({ code: 'http_error' }, error.status);
  console.error(error);
  return c.json({ code: 'internal' }, 500);
}
