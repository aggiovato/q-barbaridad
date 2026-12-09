/**
 * Quantities as integer thousandths of the product's sale unit, so packs and loose goods share
 * one exact type: 1 pack = 1000, 1,5 lb = 1500, 250 ml of a litre product = 250. Never a float.
 */
export type Qty = number & { readonly __brand: 'Qty' };

/** How a product is sold: by the pack or unit (`u`), or loose by the pound, kilo or litre. */
export const SALE_UNITS = ['u', 'lb', 'kg', 'l'] as const;

export type SaleUnit = (typeof SALE_UNITS)[number];

export const QTY_SCALE = 1000;
