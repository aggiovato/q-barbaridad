import { changeLog } from '@qb/db';
import type { Database } from './db';

/** What devices are told to pull again. Values match the `entity` column of `change_log`. */
export const ChangedEntity = {
  Order: 'order',
  Product: 'product',
} as const;
export type ChangedEntity = (typeof ChangedEntity)[keyof typeof ChangedEntity];

/** The change-log entry that tells devices to pull an entity again; written in the same batch. */
export const logChange = (db: Database, entity: ChangedEntity, entityId: string, at: number) =>
  db.insert(changeLog).values({ entity, entityId, at });
