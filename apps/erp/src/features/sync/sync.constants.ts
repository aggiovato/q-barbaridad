/** Commands per push: well under the contract's 100, so a slow connection finishes each one. */
export const PUSH_BATCH = 50;

/** Changes per pull page. */
export const PULL_PAGE = 500;

/** How often to sync while the app is in view (ms): orders from the store arrive at least this fast. */
export const SYNC_EVERY_MS = 60_000;

/** A pause after recording something before sending it (ms): a burst of taps goes in one push. */
export const SEND_DELAY_MS = 1_000;
