import type { PullRequest } from '@qb/contracts';
import type { Clock } from '../../lib/clock';
import type { SessionUser } from '../auth/auth.types';
import type { PullRepository } from './pull.repository';
import type { PullReply } from './pull.types';

/** What a device brings down: what changed since its cursor, or a first snapshot. */
export interface PullService {
  /**
   * Without a cursor, a snapshot: the catalogue, users and settings, and the recent sales, orders
   * and till. From a cursor, the current rows of what changed after it, a page at a time
   * (`more` asks for the next). Costs, users and the till reach only the roles allowed to see them.
   * Today's best sellers come along when the device's are of another day.
   */
  pull(user: SessionUser, request: PullRequest): Promise<PullReply>;
}

export interface PullServiceDependencies {
  pulls: PullRepository;
  /** The API's public origin, the base of each photo's address. */
  publicUrl: string;
  clock: Clock;
}
