import type { Command, CommandResult } from '@qb/contracts';
import { DomainError } from '@qb/domain';
import { AppError } from '../../lib/errors';
import type { SessionUser } from '../auth/auth.types';
import { applyCommand } from './apply';
import { MAX_ATTEMPTS } from './push.constants';
import { contextNeeds, factTime, stateNeeds } from './push.needs';
import { mayApply } from './push.permissions';
import { Rejection } from './push.rejection';
import type { PushService, PushServiceDependencies } from './push.service';
import { CommitOutcome, type PushContext, type PushState } from './push.types';
import { PushWork } from './push.work';

/** One command's result: applied, or refused for a reason no retry will change. */
function applyOne(command: Command, work: PushWork, user: SessionUser, now: number) {
  try {
    if (!mayApply(user.role, command)) {
      throw new Rejection('forbidden', `A ${user.role} may not ${command.type}`);
    }
    applyCommand(command, work, { user, at: factTime(command, now) });
    return { id: command.id, status: 'applied' } as const;
  } catch (error) {
    if (error instanceof Rejection || error instanceof DomainError) {
      return {
        id: command.id,
        status: 'rejected',
        code: error.code,
        message: error.message,
      } as const;
    }
    throw error;
  }
}

/** Every command in order against what was read; the same id twice gets one result. */
function applyAll(
  commands: readonly Command[],
  user: SessionUser,
  context: PushContext,
  state: PushState,
  now: number,
) {
  const work = new PushWork(context, state, now, user.deviceId);
  const results: CommandResult[] = [];
  const seen = new Map(context.stored);
  for (const command of commands) {
    const known = seen.get(command.id);
    if (known) {
      results.push(known);
      continue;
    }
    const result = applyOne(command, work, user, now);
    seen.set(command.id, result);
    results.push(result);
    work.record({
      id: command.id,
      type: command.type,
      userId: user.id,
      deviceId: user.deviceId,
      clientAt: command.at,
      serverAt: now,
      status: result.status,
      result: JSON.stringify(result),
    });
  }
  return { results, writes: work.finish() };
}

export function createPushService({ pushes, clock }: PushServiceDependencies): PushService {
  return {
    async push(user, request) {
      if (request.deviceId !== user.deviceId) throw new AppError('wrong_device');
      for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
        const now = clock();
        const context = await pushes.loadContext(contextNeeds(request.commands));
        const state = await pushes.loadState(stateNeeds(request.commands, context, now));
        const { results, writes } = applyAll(request.commands, user, context, state, now);
        if ((await pushes.commit(writes)) === CommitOutcome.Saved) return { results };
      }
      throw new AppError('sync_busy');
    },
  };
}
