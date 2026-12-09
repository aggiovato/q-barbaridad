import { formatMoney, type Cents } from '@qb/domain';

/** A price as the store shows it: «1.200 CUP», cents only when there are any. */
export const formatPrice = (amount: Cents) => formatMoney(amount, { compact: true });
