import { formatMoney, type Cents } from '@qb/domain';

/** A price as the shop writes it: «1.870 CUP», cents only when there are any. */
export const formatPrice = (amount: Cents) => formatMoney(amount, { compact: true });

/** An amount as a money field shows it to edit: «195», «195,50» (read back by `parseMoney`). */
export const formatAmountInput = (amount: Cents) =>
  formatMoney(amount, { compact: true, withCode: false });
