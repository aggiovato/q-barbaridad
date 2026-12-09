import { fromPesos } from '@qb/domain';

/** Products on the quick-sale grid when nothing is searched. */
export const TOP_SELLERS = 12;

/** «Más vendidos» counts the sales of this many days (what the first pull brings). */
export const TOP_SELLERS_DAYS = 35;

/** Results shown for a search; more means the search should be narrower. */
export const SEARCH_LIMIT = 60;

/** Below this many units available a tile says how many are left (thousandths of the unit). */
export const LOW_STOCK = 5_000;

/** The notes a change suggestion rounds up to, in cents. */
export const NOTES = [fromPesos(100), fromPesos(200), fromPesos(500), fromPesos(1000)];

/** Quick quantities for loose goods, in thousandths of the unit. */
export const LOOSE_PRESETS = [500, 1000, 1500, 2000];
