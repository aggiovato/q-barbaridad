import { useEffect } from 'react';

/**
 * Registers the store's service worker (`/sw.js`, built by `pwa/plugin.ts`) in production builds:
 * the store installs as an app and keeps what was seen for when the connection fails.
 */
export function useServiceWorker() {
  useEffect(() => {
    if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return;
    navigator.serviceWorker.register('/sw.js').catch((error: unknown) => {
      console.warn('The service worker could not be registered', error);
    });
  }, []);
}
