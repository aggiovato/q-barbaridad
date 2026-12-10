import { PullResponse, PushResponse, type Command } from '@qb/contracts';
import { apiFetch } from '../../../lib/api';
import { PULL_PAGE } from '../sync.constants';

/** Sends commands in order; each comes back applied or rejected for good. */
export async function pushCommands(deviceId: string, commands: Command[]) {
  const reply = await apiFetch('/sync/push', { json: { deviceId, commands } });
  return PushResponse.parse(reply).results;
}

/**
 * What changed after `since`, or a snapshot without it. `ranked` is the day of the best sellers
 * the device holds: the reply brings today's when it is another.
 */
export async function pullChanges(since: number | undefined, ranked: number | undefined) {
  const query = new URLSearchParams();
  if (since !== undefined) {
    query.set('since', String(since));
    query.set('limit', String(PULL_PAGE));
  }
  if (ranked !== undefined) query.set('ranked', String(ranked));
  const search = query.size > 0 ? `?${query}` : '';
  return PullResponse.parse(await apiFetch(`/sync/pull${search}`));
}
