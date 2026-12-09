import type { SaleUnit } from '@qb/domain';

/** An active product offered online, with the figures the catalogue is worked out from. */
export interface OnlineProductRecord {
  id: string;
  slug: string;
  name: string;
  category: string | null;
  unit: SaleUnit;
  priceCents: number;
  offerPriceCents: number | null;
  artKey: string | null;
  stockOnHandMilli: number;
  reservedMilli: number;
}
