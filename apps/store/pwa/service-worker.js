/*
 * The store's service worker. Pages always come from the network first: a price or a stock
 * figure is never taken from the device while the network answers. What it keeps is a way out
 * when the connection fails (costly, unreliable data): the app's code, styles and fonts from the
 * first visit; the pages, art and photos already seen. Reserving needs the network; nothing is
 * queued. Generated per build by `pwa/plugin.ts`, which fills in the version and the file list.
 */
const VERSION = '__VERSION__';
const PRECACHE = __PRECACHE__;

const SHELL = `qb-shell-${VERSION}`;
const PAGES = 'qb-pages';
const MEDIA = 'qb-media';
/** How long a page waits for the network before showing the copy kept here. */
const NETWORK_TIMEOUT_MS = 6000;
const MAX_PAGES = 40;
const MAX_MEDIA = 300;

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(SHELL)
      .then((cache) => cache.addAll(PRECACHE))
      // A new version takes over at once: no form state lives here to lose.
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key.startsWith('qb-shell-') && key !== SHELL)
            .map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

/** Keeps at most `max` entries in a cache, dropping the oldest. */
async function trim(name, max) {
  const cache = await caches.open(name);
  const keys = await cache.keys();
  await Promise.all(keys.slice(0, Math.max(0, keys.length - max)).map((key) => cache.delete(key)));
}

/** Files whose address changes with their content: the device's copy, else the network's. */
async function cacheFirst(request, name, max) {
  const cached = await caches.match(request);
  if (cached) return cached;
  const response = await fetch(request);
  if (response.ok) {
    const cache = await caches.open(name);
    await cache.put(request, response.clone());
    if (max) void trim(name, max);
  }
  return response;
}

/** Pages and their data: the network, and the last copy only when it fails or takes too long. */
async function networkFirst(request) {
  const cache = await caches.open(PAGES);
  try {
    const response = await Promise.race([
      fetch(request),
      new Promise((_, reject) =>
        setTimeout(() => reject(new Error('timeout')), NETWORK_TIMEOUT_MS),
      ),
    ]);
    if (response.ok && !response.redirected) {
      await cache.put(request, response.clone());
      void trim(PAGES, MAX_PAGES);
    }
    return response;
  } catch (error) {
    const cached = await cache.match(request);
    if (cached) return cached;
    // A page never seen: the home, if it was.
    if (request.mode === 'navigate') {
      const home = await cache.match('/');
      if (home) return home;
    }
    throw error;
  }
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);

  if (url.origin === self.location.origin) {
    if (url.pathname.startsWith('/assets/') || url.pathname.startsWith('/art/')) {
      event.respondWith(cacheFirst(request, MEDIA, MAX_MEDIA));
    } else if (request.mode === 'navigate' || url.pathname.endsWith('.data')) {
      event.respondWith(networkFirst(request));
    }
    return;
  }
  // Product photos from the API: a new photo is a new address.
  if (url.pathname.startsWith('/images/products/')) {
    event.respondWith(cacheFirst(request, MEDIA, MAX_MEDIA));
  }
});
