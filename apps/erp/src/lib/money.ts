import { formatMoney, type Cents } from '@qb/domain';

/** A price as the shop writes it: «1.870 CUP», cents only when there are any. */
export const formatPrice = (amount: Cents) => formatMoney(amount, { compact: true });
