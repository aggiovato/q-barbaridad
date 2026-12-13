import { db, readMeta, writeMeta } from '../../db/database';
import { ApiError, OfflineError } from '../../lib/api';
import { deviceId } from '../../lib/device';
import { sendPhoto } from './api/photos.api';
import { pullChanges, pushCommands } from './api/sync.api';
import { applyPull } from './apply-pull';
import { PUSH_BATCH, SEND_DELAY_MS, SYNC_EVERY_MS } from './sync.constants';
import { setSyncState } from './sync-store';
import { SyncPhase } from './sync.types';

/**
 * Sends the outbox in order, then brings down what changed. Push comes first, so what this device
 * recorded is on the server before its rows are replaced. Returns whether a command was refused:
 * then its local effect was wrong, and only a fresh snapshot sets the copy right.
 */
async function pushOutbox(): Promise<boolean> {
  let refused = false;
  for (;;) {
    const batch = await db.outbox.orderBy('seq').limit(PUSH_BATCH).toArray();
    if (batch.length === 0) return refused;
    const results = await pushCommands(
      deviceId(),
      batch.map((entry) => entry.command),
    );
    const sent = new Map(batch.map((entry) => [entry.command.id, entry]));
    const now = Date.now();
    await db.transaction('rw', db.outbox, db.rejected, async () => {
      for (const result of results) {
        const entry = sent.get(result.id);
        if (entry?.seq === undefined) continue;
        if (result.status === 'rejected') {
          refused = true;
          await db.rejected.put({
            id: result.id,
            command: entry.command,
            code: result.code,
            message: result.message,
            at: now,
          });
        }
        await db.outbox.delete(entry.seq);
      }
    });
  }
}

/**
 * Sends the photos made here, after the commands (a new product reaches the server before its
 * photo). One the server refuses for good (no such product, not the owner, not a photo) is
 * dropped; a photo replaced meanwhile on this device stays for the next round.
 */
async function sendPhotos() {
  for (const photo of await db.photos.toArray()) {
    try {
      await sendPhoto(photo);
    } catch (error) {
      const refused = error instanceof ApiError && [400, 403, 404].includes(error.status);
      if (!refused) throw error;
      console.warn('Photo refused', photo.productId, error.code);
    }
    await db.transaction('rw', db.photos, async () => {
      const current = await db.photos.get(photo.productId);
      if (current?.photoId === photo.photoId) await db.photos.delete(photo.productId);
    });
  }
}

/** Pulls every page; returns false if the outbox filled meanwhile and nothing was applied. */
async function pullAll(snapshot: boolean): Promise<boolean> {
  let since = snapshot ? undefined : await readMeta('cursor');
  for (;;) {
    const pull = await pullChanges(since, (await readMeta('topSellers'))?.day);
    if (!(await applyPull(pull, since === undefined))) return false;
    if (!pull.more) return true;
    since = pull.cursor;
  }
}

async function syncOnce(): Promise<boolean> {
  if (!(await readMeta('session'))) return true;
  setSyncState({ phase: SyncPhase.Syncing });
  try {
    const refused = await pushOutbox();
    await sendPhotos();
    const firstSync = (await readMeta('cursor')) === undefined;
    if (!(await pullAll(refused || firstSync))) return false;
    const now = Date.now();
    await writeMeta('lastSyncAt', now);
    setSyncState({ phase: SyncPhase.Idle, lastSyncAt: now });
  } catch (error) {
    if (error instanceof OfflineError) setSyncState({ phase: SyncPhase.Offline });
    else if (error instanceof ApiError && error.status === 401) {
      setSyncState({ phase: SyncPhase.SignedOut });
    } else {
      console.error(error);
      setSyncState({ phase: SyncPhase.Failed });
    }
  }
  return true;
}

let running: Promise<void> | undefined;
let again = false;

/**
 * Syncs now. One sync at a time: asked while one runs, it runs once more afterwards, so nothing
 * recorded in between waits for the timer.
 */
export function syncNow(): Promise<void> {
  if (running) {
    again = true;
    return running;
  }
  running = (async () => {
    do {
      again = false;
      if (!(await syncOnce())) again = true;
    } while (again);
  })().finally(() => {
    running = undefined;
  });
  return running;
}

let pending: ReturnType<typeof setTimeout> | undefined;

/** Syncs shortly, once: a burst of recorded commands goes in one push. */
export function requestSync() {
  clearTimeout(pending);
  pending = setTimeout(() => void syncNow(), SEND_DELAY_MS);
}

/**
 * Syncs while the app runs: now, when the connection comes back, when the app returns to view and
 * on a timer while it is in view (not the Background Sync API: Safari and Firefox lack it).
 * Returns the function that stops it.
 */
export function startSync(): () => void {
  const run = () => void syncNow();
  const inView = () => document.visibilityState === 'visible';
  const onVisible = () => inView() && run();
  void readMeta('lastSyncAt').then((lastSyncAt) => setSyncState({ lastSyncAt }));
  window.addEventListener('online', run);
  document.addEventListener('visibilitychange', onVisible);
  const timer = setInterval(() => inView() && run(), SYNC_EVERY_MS);
  run();
  return () => {
    window.removeEventListener('online', run);
    document.removeEventListener('visibilitychange', onVisible);
    clearInterval(timer);
    clearTimeout(pending);
  };
}
