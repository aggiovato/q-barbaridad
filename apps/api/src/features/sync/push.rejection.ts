import type { DomainErrorCode } from '@qb/domain';

/** Why the API refuses a command, beside the domain's own rules. */
export type RejectionCode =
  | DomainErrorCode
  /** The signed-in role may not do this. */
  | 'forbidden'
  /** It names a product, sale, order or category the server does not have. */
  | 'not_found'
  /** It would create something whose id is already used. */
  | 'already_exists'
  /** Another product already has this SKU. */
  | 'sku_taken'
  /** Another product already has the slug chosen for a new one. */
  | 'slug_taken';

/**
 * A command refused for good: resending it will not change the answer, so the result is stored
 * and the device drops it from its outbox and shows why.
 */
export class Rejection extends Error {
  readonly code: RejectionCode;

  constructor(code: RejectionCode, message: string) {
    super(message);
    this.name = 'Rejection';
    this.code = code;
  }
}
