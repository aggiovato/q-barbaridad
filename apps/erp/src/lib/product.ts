import type { Cents } from '@qb/domain';
import type { ProductRow } from '../db/db.types';
import { fold } from './text';

/** What the customer pays now: the offer while one runs, as the store shows it. */
export const sellingPrice = (product: ProductRow): Cents => product.offerPrice ?? product.price;

/**
 * A product as searches read it, accents and case folded: its name, and its codes (the barcode
 * and the slug, the code a product without a barcode goes by).
 */
export const searchText = (product: ProductRow) => ({
  name: fold(product.name),
  code: `${fold(product.sku ?? '')} ${product.slug}`,
});

/** The words of a query, folded; empty when there is nothing to search for. */
export const queryWords = (query: string) => fold(query).split(/\s+/).filter(Boolean);
