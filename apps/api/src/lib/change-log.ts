import { changeLog } from '@qb/db';
import type { Database } from './db';

/** What devices are told to pull again. Values match the `entity` column of `change_log`. */
export const ChangedEntity = {
  Category: 'category',
  Product: 'product',
  User: 'user',
  Order: 'order',
  Sale: 'sale',
  /** A till session; its id is the business day (YYYYMMDD). */
  CashDay: 'cash_day',
  Settings: 'settings',
} as const;
export type ChangedEntity = (typeof ChangedEntity)[keyof typeof ChangedEntity];

/** The change-log entry that tells devices to pull an entity again; written in the same batch. */
export const logChange = (db: Database, entity: ChangedEntity, entityId: string, at: number) =>
  db.insert(changeLog).values({ entity, entityId, at });
