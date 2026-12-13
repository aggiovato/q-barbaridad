import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';
import { sharedArt } from '@qb/ui/vite';
import { defineConfig } from 'vite';

// The ERP is an installable PWA: every asset is precached so it opens and works offline.
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    sharedArt(),
    VitePWA({
      registerType: 'prompt',
      includeAssets: ['favicon.svg', 'apple-touch-icon.png'],
      manifest: {
        name: "Q'Barbaridad · Gestión",
        short_name: 'QB Gestión',
        lang: 'es',
        start_url: '/',
        display: 'standalone',
        background_color: '#fefbf7',
        theme_color: '#1b5858',
        // The owner's app icon: the mark in white on teal, full bleed, inside the maskable safe zone.
        icons: [
          { src: '/pwa-192.png', sizes: '192x192', type: 'image/png', purpose: 'any maskable' },
          { src: '/pwa-512.png', sizes: '512x512', type: 'image/png', purpose: 'any maskable' },
        ],
      },
      // The packshot gallery works offline at its small size; the 512s load only when online.
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,woff2}', 'art/*-256.webp'],
        // Product photos, once seen, stay for offline use: their address never changes content.
        runtimeCaching: [
          {
            urlPattern: ({ url }) => url.pathname.startsWith('/images/products/'),
            handler: 'CacheFirst',
            options: {
              cacheName: 'product-photos',
              expiration: { maxEntries: 600, maxAgeSeconds: 60 * 60 * 24 * 365 },
              cacheableResponse: { statuses: [200] },
            },
          },
        ],
      },
    }),
  ],
});
