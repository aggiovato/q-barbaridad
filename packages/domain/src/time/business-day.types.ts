/** A calendar day of the shop as the number YYYYMMDD (20261209). */
export type BusinessDay = number & { readonly __brand: 'BusinessDay' };

/** The default shop time zone; the settings may set another. */
export const SHOP_TIME_ZONE = 'America/Havana';
