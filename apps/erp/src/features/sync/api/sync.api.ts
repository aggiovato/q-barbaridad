import { PullResponse, PushResponse, type Command } from '@qb/contracts';
import { apiFetch } from '../../../lib/api';
import { PULL_PAGE } from '../sync.constants';

/** Sends commands in order; each comes back applied or rejected for good. */
export async function pushCommands(deviceId: string, commands: Command[]) {
  const reply = await apiFetch('/sync/push', { json: { deviceId, commands } });
  return PushResponse.parse(reply).results;
}

/** What changed after `since`, or a snapshot without it. */
export async function pullChanges(since: number | undefined) {
  const query = since === undefined ? '' : `?since=${since}&limit=${PULL_PAGE}`;
  return PullResponse.parse(await apiFetch(`/sync/pull${query}`));
}
