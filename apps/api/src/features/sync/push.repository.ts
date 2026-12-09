import type {
  CommitOutcome,
  ContextNeeds,
  PushContext,
  PushState,
  PushWrites,
  StateNeeds,
} from './push.types';

/** What a push reads and writes. Reads come in two batches; the write is one batch. */
export interface PushRepository {
  /** The shop's rules, stored results, and the sales, orders and ids the commands name. */
  loadContext(needs: ContextNeeds): Promise<PushContext>;
  /** The products the commands touch, and the till from the session before the earliest day. */
  loadState(needs: StateNeeds): Promise<PushState>;
  /**
   * Writes everything, guarded by the versions read: if a product, an order or the till changed
   * since, or a fact id was taken meanwhile, nothing is written and the outcome is a conflict.
   */
  commit(writes: PushWrites): Promise<CommitOutcome>;
}
