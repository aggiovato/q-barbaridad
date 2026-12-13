import type { Command, CommandResult, Me, PullResponse, TopSellers } from '@qb/contracts';

/** The rows a device keeps, exactly as a pull gives them. */
type Changes = Required<PullResponse['changes']>;
export type CategoryRow = Changes['categories'][number];
export type ProductRow = Changes['products'][number];
export type UserRow = Changes['users'][number];
export type OrderRow = Changes['orders'][number];
export type SaleRow = Changes['sales'][number];
export type CashDayRow = Changes['cashDays'][number];
export type SettingsRow = Changes['settings'];

/** A line of the sale being rung up: the product and how much (thousandths of its unit). */
export interface TicketLine {
  productId: string;
  qty: number;
}

/** A command waiting to reach the server, in the order it was recorded. */
export interface OutboxEntry {
  /** Its place in the queue; Dexie numbers it. */
  seq?: number;
  command: Command;
}

/**
 * A product's new photo (both sizes, made on this device) or its removal (no sizes), waiting to
 * reach the server. One per product: a later change replaces it before it is sent. Its id (UUID
 * v7) says when it was made, so the server keeps the latest whatever order they arrive in.
 */
export interface PendingPhoto {
  productId: string;
  photoId: string;
  sizes: { small: Blob; large: Blob } | null;
}

/** A command the server refused for good, kept so the owner sees what did not count and why. */
export interface RejectedCommand {
  id: string;
  command: Command;
  code: Extract<CommandResult, { status: 'rejected' }>['code'];
  message: string;
  /** When the server refused it (ms). */
  at: number;
}

/** Small facts about this device's copy, one row each. */
export type MetaEntry =
  /** Who signed in on this device last: their data is what the tables hold. */
  | { key: 'session'; value: Me }
  /** The cursor of the last pull. */
  | { key: 'cursor'; value: number }
  /** When the last sync finished (ms). */
  | { key: 'lastSyncAt'; value: number }
  | { key: 'settings'; value: SettingsRow }
  /** «Más vendidos», ranked by the server once a day. */
  | { key: 'topSellers'; value: TopSellers }
  /** The sale being rung up: it survives a reload, and signing out empties it with the rest. */
  | { key: 'ticket'; value: TicketLine[] };

export type MetaKey = MetaEntry['key'];
export type MetaValue<K extends MetaKey> = Extract<MetaEntry, { key: K }>['value'];
