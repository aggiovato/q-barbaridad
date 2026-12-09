import { Command, uuidv7, type CommandInput } from '@qb/contracts';
import { db } from '../../db/database';
import { requestSync } from './sync-engine';

type CommandType = CommandInput['type'];
export type PayloadOf<T extends CommandType> = Extract<CommandInput, { type: T }>['payload'];

/**
 * Queues what just happened for the server. Call it inside the same Dexie transaction that
 * changes the local copy (with `db.outbox` in its tables), so the screen and the queue never
 * disagree: both land, or neither. The command is checked against the contract here, so a
 * malformed one fails at the counter, not on the server hours later.
 */
export async function recordCommand<T extends CommandType>(
  type: T,
  payload: PayloadOf<T>,
  at = Date.now(),
): Promise<Command> {
  const command = Command.parse({ id: uuidv7(at), type, at, payload });
  await db.outbox.add({ command });
  requestSync();
  return command;
}
