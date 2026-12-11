import type { RankingWindow } from '../../lib/top-sellers';
import type { ChangedIds, ChangeLogPage, PulledRecords, SnapshotWindow } from './pull.types';

/** What a device pulls: the change log, and the current rows it names. */
export interface PullRepository {
  /** Change-log entries after `since`, in order, at most `limit`. */
  changesSince(since: number, limit: number): Promise<ChangeLogPage>;
  /** The current rows of what changed. */
  rowsOf(ids: ChangedIds): Promise<PulledRecords>;
  /**
   * Everything a first sync needs, read at one moment, and the change log's position then: what
   * changes after it comes in the next pull.
   */
  snapshot(window: SnapshotWindow): Promise<{ cursor: number; records: PulledRecords }>;
  /**
   * The active products in the most sales of the window that were not voided, most first, ties
   * by name; at most `limit` ids.
   */
  topSellers(window: RankingWindow, limit: number): Promise<string[]>;
  /** Notes when a device last synced. */
  markSynced(deviceId: string, now: number): Promise<void>;
}
