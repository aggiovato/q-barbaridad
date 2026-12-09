/** The current time in ms since the epoch. Injected into services so tests can set it. */
export type Clock = () => number;

export const systemClock: Clock = Date.now;
