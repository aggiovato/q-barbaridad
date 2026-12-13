import type { ContentfulStatusCode } from 'hono/utils/http-status';

/**
 * The API's own error codes and the HTTP status each answers with. Services throw by code and
 * never think in HTTP; this table is the one place that maps the two.
 */
export const ERROR_STATUS = {
  invalid_json: 400,
  signed_out: 401,
  wrong_credentials: 401,
  /** The session belongs to another device than the one the request names. */
  wrong_device: 403,
  /** The signed-in role may not do this (an assistant changing a photo). */
  forbidden: 403,
  /** A photo upload that is not two sizes of WebP or JPEG within their limits. */
  invalid_photo: 400,
  order_not_found: 404,
  /** No product has the slug a store page asked for. */
  product_not_found: 404,
  short: 409,
  option_unavailable: 422,
  too_many_attempts: 429,
  /** Other writes kept getting in the way; nothing was applied, the device retries later. */
  sync_busy: 503,
} as const satisfies Record<string, ContentfulStatusCode>;

export type AppErrorCode = keyof typeof ERROR_STATUS;
