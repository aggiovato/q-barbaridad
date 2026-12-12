import type { Cents, Offer, Qty, SaleUnit } from '@qb/domain';

/** Which products the list shows by lifecycle; `current` is active and paused (not retired). */
export const STATE_FILTERS = ['current', 'active', 'paused', 'retired', 'all'] as const;
export type StateFilter = (typeof STATE_FILTERS)[number];

/** Where a product is offered: anywhere, in the online store, or only at the counter. */
export const PLACE_FILTERS = ['all', 'online', 'counter'] as const;
export type PlaceFilter = (typeof PLACE_FILTERS)[number];

export interface ProductFilters {
  query: string;
  state: StateFilter;
  place: PlaceFilter;
  /** Only what is sold out or running low. */
  low: boolean;
}

/** The product form as typed: text until it is checked, so nothing is lost while editing. */
export interface ProductDraft {
  name: string;
  slug: string;
  /** Whether the person changed the slug; until then it follows the name. */
  slugEdited: boolean;
  categoryId: string;
  unit: SaleUnit;
  sku: string;
  description: string;
  cost: string;
  price: string;
  /** Whether the offer is on; switching it off keeps the percent for next time. */
  offerActive: boolean;
  offerPercent: string;
  openingStock: string;
  online: boolean;
  artKey: string | null;
}

export type DraftField = keyof Omit<ProductDraft, 'slugEdited'>;

/** What the form checks a draft against: the rest of the catalogue and the shop's rules. */
export interface DraftContext {
  /** The product being edited; none while creating. */
  productId?: string;
  /** The cost margins are measured from: typed when creating, the last purchase's when editing. */
  lastCost?: Cents;
  slugs: ReadonlyMap<string, string>;
  skus: ReadonlyMap<string, string>;
  /** Names by product id, to say who already has a code. */
  names: ReadonlyMap<string, string>;
}

/** A checked draft, ready to become a command. */
export interface ProductValues {
  name: string;
  slug: string;
  categoryId: string | null;
  unit: SaleUnit;
  sku: string | null;
  description: string | null;
  cost: Cents;
  price: Cents;
  offer: Offer;
  /** What the offer leaves the price at while it is on (`activeOfferPrice`). */
  offerPrice: Cents | null;
  openingStock: Qty;
  online: boolean;
  artKey: string | null;
}

export type DraftCheck =
  { ok: true; values: ProductValues } | { ok: false; errors: Partial<Record<DraftField, string>> };
