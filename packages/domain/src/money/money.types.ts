/** An amount of CUP in integer cents: 1.234,56 CUP is 123456. */
export type Cents = number & { readonly __brand: 'Cents' };

/** The shop's only currency. */
export const CURRENCY_CODE = 'CUP';

export interface FormatMoneyOptions {
  /** Drop `,00` on whole amounts, as shelf labels do. Default false. */
  compact?: boolean;
  /** Append the currency code. Default true. */
  withCode?: boolean;
}
