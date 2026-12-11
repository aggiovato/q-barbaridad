import type { TicketLine } from '../../db/db.types';
import { notify as show } from '../../lib/notice';
import { restoreTicket } from './actions/ticket';

/** A notice at the counter; with `undo`, the ticket lines «Deshacer» brings back. */
export const notify = (message: string, undo?: readonly TicketLine[]) =>
  show(message, undo && (() => restoreTicket(undo)));
