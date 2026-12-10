import type { PullResponse } from '@qb/contracts';
import type {
  categories,
  customerOrders,
  orderLines,
  products,
  saleLines,
  sales,
  saleVoids,
  settings,
  users,
} from '@qb/db';
import type { z } from 'zod';

/** The rows a pull reads, as stored. */
export type CategoryRecord = typeof categories.$inferSelect;
export type ProductRecord = typeof products.$inferSelect;
export type OrderRecord = typeof customerOrders.$inferSelect;
export type OrderLineRecord = typeof orderLines.$inferSelect;
export type SaleRecord = typeof sales.$inferSelect;
export type SaleLineRecord = typeof saleLines.$inferSelect;
export type SaleVoidRecord = typeof saleVoids.$inferSelect;
export type SettingsRecord = typeof settings.$inferSelect;
export type UserRecord = Pick<
  typeof users.$inferSelect,
  'id' | 'displayName' | 'role' | 'disabledAt'
>;

/** A till session with what its closing needs (see `till-summary.ts`). */
export interface CashDayRecord {
  day: number;
  opening: number;
  closedAt: number | null;
  lastCount: number | null;
  movedTotal: number;
  movedAfterCount: number;
}

/** Everything a pull sends, before it is shaped for the device. */
export interface PulledRecords {
  categories: CategoryRecord[];
  products: ProductRecord[];
  users: UserRecord[];
  orders: OrderRecord[];
  orderLines: OrderLineRecord[];
  sales: SaleRecord[];
  saleLines: SaleLineRecord[];
  saleVoids: SaleVoidRecord[];
  cashDays: CashDayRecord[];
  settings: SettingsRecord | undefined;
}

/** Which rows changed, by entity, as the change log names them. */
export interface ChangedIds {
  categories: string[];
  products: string[];
  users: string[];
  orders: string[];
  sales: string[];
  cashDays: number[];
  settings: boolean;
}

export interface ChangeLogPage {
  /** The entries after the cursor, at most the limit. */
  entries: { seq: number; entity: string; entityId: string }[];
  /** Whether more entries follow the last one. */
  more: boolean;
}

/** How far back a first sync reaches for sales, orders and the till. */
export interface SnapshotWindow {
  /** Sales and orders since this moment (ms); orders still holding goods, whenever placed. */
  since: number;
  /** Till sessions from this business day on (YYYYMMDD). */
  fromDay: number;
}

/** What a pull answers, as it goes on the wire (plain numbers; the device's parse brands them). */
export type PullReply = z.input<typeof PullResponse>;
export type PulledChanges = PullReply['changes'];

/** The business days a ranking counts: from `fromDay` up to, not including, `beforeDay`. */
export interface RankingWindow {
  fromDay: number;
  beforeDay: number;
}

/** What the signed-in role may see beyond the catalogue, orders and sales. */
export interface PullView {
  costs: boolean;
  users: boolean;
  till: boolean;
}
