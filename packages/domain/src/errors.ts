/**
 * A broken business rule. The code is what callers branch on (the ERP shows its own copy, the API
 * maps it to a response); the message is for logs and tests, in English.
 */
export type DomainErrorCode =
  | 'invalid_quantity'
  | 'invalid_amount'
  | 'no_lines'
  | 'product_retired'
  | 'below_min_margin'
  | 'invalid_transition'
  | 'reason_required'
  | 'already_voided';

export class DomainError extends Error {
  readonly code: DomainErrorCode;

  constructor(code: DomainErrorCode, message: string) {
    super(message);
    this.name = 'DomainError';
    this.code = code;
  }
}
