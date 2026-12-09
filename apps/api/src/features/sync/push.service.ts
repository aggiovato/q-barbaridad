import type { PushRequest, PushResponse } from '@qb/contracts';
import type { Clock } from '../../lib/clock';
import type { SessionUser } from '../auth/auth.types';
import type { PushRepository } from './push.repository';

/** A device's outbox reaching the server: the facts it recorded, applied in order. */
export interface PushService {
  /**
   * Applies each command not seen before and returns every command's result, in order: applied,
   * or rejected for good with the reason. A command already received returns its stored result,
   * so resending a push is harmless. All of a push lands together, or none of it does.
   */
  push(user: SessionUser, request: PushRequest): Promise<PushResponse>;
}

export interface PushServiceDependencies {
  pushes: PushRepository;
  clock: Clock;
}
