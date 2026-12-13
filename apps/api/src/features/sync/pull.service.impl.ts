import { businessDay, can } from '@qb/domain';
import { ChangedEntity } from '../../lib/change-log';
import { rankingWindow, TOP_SELLERS } from '../../lib/top-sellers';
import { SNAPSHOT_DAYS } from './pull.constants';
import { toPulledChanges } from './pull.mappers';
import type { PullService, PullServiceDependencies } from './pull.service';
import type { ChangedIds, ChangeLogPage, PullReply, PullView } from './pull.types';

const DAY_MS = 24 * 60 * 60 * 1000;

/** The change log's entries, as the ids of each entity to read (the latest of each, once). */
function changedIds(entries: ChangeLogPage['entries'], view: PullView): ChangedIds {
  const ids = {
    categories: new Set<string>(),
    products: new Set<string>(),
    users: new Set<string>(),
    orders: new Set<string>(),
    sales: new Set<string>(),
    cashDays: new Set<number>(),
  };
  let settings = false;
  for (const { entity, entityId } of entries) {
    if (entity === ChangedEntity.Category) ids.categories.add(entityId);
    else if (entity === ChangedEntity.Product) ids.products.add(entityId);
    else if (entity === ChangedEntity.User && view.users) ids.users.add(entityId);
    else if (entity === ChangedEntity.Order) ids.orders.add(entityId);
    else if (entity === ChangedEntity.Sale) ids.sales.add(entityId);
    else if (entity === ChangedEntity.CashDay && view.till) ids.cashDays.add(Number(entityId));
    else if (entity === ChangedEntity.Settings) settings = true;
  }
  return {
    categories: [...ids.categories],
    products: [...ids.products],
    users: [...ids.users],
    orders: [...ids.orders],
    sales: [...ids.sales],
    cashDays: [...ids.cashDays],
    settings,
  };
}

export function createPullService({
  pulls,
  publicUrl,
  clock,
}: PullServiceDependencies): PullService {
  /** Today's best sellers, unless the device already holds them. */
  async function topSellers(now: number, ranked: number | undefined): Promise<Partial<PullReply>> {
    const today = businessDay(now);
    if (ranked === today) return {};
    // Ranked once a day per device (see `PullRequest.ranked`), so its read stays cheap.
    const productIds = await pulls.topSellers(rankingWindow(now), TOP_SELLERS);
    return { topSellers: { day: today, productIds } };
  }

  return {
    async pull(user, { since, limit, ranked }) {
      const view: PullView = {
        costs: can(user.role, 'costs.view'),
        users: can(user.role, 'users.manage'),
        till: can(user.role, 'cash.manage'),
      };
      const now = clock();
      if (since === undefined) {
        const from = now - SNAPSHOT_DAYS * DAY_MS;
        const { cursor, records } = await pulls.snapshot({
          since: from,
          fromDay: businessDay(from),
        });
        await pulls.markSynced(user.deviceId, now);
        return {
          cursor,
          more: false,
          changes: toPulledChanges(records, view, publicUrl),
          ...(await topSellers(now, ranked)),
        };
      }
      const page = await pulls.changesSince(since, limit);
      const records = await pulls.rowsOf(changedIds(page.entries, view));
      await pulls.markSynced(user.deviceId, now);
      return {
        cursor: page.entries.at(-1)?.seq ?? since,
        more: page.more,
        changes: toPulledChanges(records, view, publicUrl),
        ...(await topSellers(now, ranked)),
      };
    },
  };
}
