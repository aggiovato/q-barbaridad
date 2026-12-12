import type { RouterContextProvider } from 'react-router';
import { workerContext } from './worker';

/** The API's origin as the binding sees it: any host does, the request never leaves Cloudflare. */
const ORIGIN = 'https://qb-api.internal';

/** The API answered something other than success; `status` 404 means it has no such thing. */
export class ApiError extends Error {
  readonly status: number;
  constructor(status: number, path: string) {
    super(`${status} from the API for ${path}`);
    this.name = 'ApiError';
    this.status = status;
  }
}

/**
 * Reads JSON from the shop's API through the `API` service binding (Worker to Worker). A binding
 * skips Cloudflare's edge cache, so successful answers are kept in the data centre's cache for as
 * long as the API's `Cache-Control` allows (the catalogue: a minute); every visit in that minute
 * is served without calling the API.
 */
export async function getFromApi(context: Readonly<RouterContextProvider>, path: string) {
  const { env, ctx } = context.get(workerContext);
  const request = new Request(`${ORIGIN}${path}`);
  // Not every runtime has the Cache API (unit tests): without one, ask every time.
  const cache = typeof caches === 'undefined' ? undefined : await caches.open('qb-api');
  const cached = await cache?.match(request);
  const response = cached ?? (await env.API.fetch(request));
  if (!response.ok) throw new ApiError(response.status, path);
  if (!cached && cache) ctx.waitUntil(cache.put(request, response.clone()));
  return (await response.json()) as unknown;
}
