import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import type { Plugin } from 'vite';
import { META_THEME_COLOR } from '@qb/ui/meta-colors';

/**
 * What a first visit keeps for later: the app's code, styles and fonts, most of which the page has
 * just loaded anyway (the rest is about 50 kB). Art and photos are kept as they are seen, so a
 * visit never pays for pictures of products nobody looked at.
 */
const KEEP = [/^assets\/.+\.(js|css|woff2)$/];

/**
 * Makes the store installable: writes `manifest.webmanifest` and `sw.js` into the client build.
 * The service worker gets this build's file list and a version from it, so each deploy brings a
 * worker that keeps exactly its own files and drops the previous ones.
 */
export function storePwa(): Plugin {
  const template = readFileSync(new URL('./service-worker.js', import.meta.url), 'utf8');
  return {
    name: 'qb-store-pwa',
    apply: 'build',
    applyToEnvironment: (environment) => environment.name === 'client',
    generateBundle(_options, bundle) {
      const files = Object.keys(bundle).filter((file) =>
        KEEP.some((pattern) => pattern.test(file)),
      );
      const version = createHash('sha256')
        .update(files.sort().join('\n'))
        .digest('hex')
        .slice(0, 12);
      const precache = [
        '/manifest.webmanifest',
        '/favicon.svg',
        ...files.map((file) => `/${file}`),
      ];
      this.emitFile({
        type: 'asset',
        fileName: 'sw.js',
        source: template
          .replace("'__VERSION__'", JSON.stringify(version))
          .replace('__PRECACHE__', JSON.stringify(precache)),
      });
      this.emitFile({
        type: 'asset',
        fileName: 'manifest.webmanifest',
        source: JSON.stringify(
          {
            name: "Q'Barbaridad",
            short_name: "Q'Barbaridad",
            description: 'Reserva desde el móvil y recoge en la tienda con tu número.',
            lang: 'es',
            start_url: '/',
            scope: '/',
            display: 'standalone',
            background_color: META_THEME_COLOR.light,
            theme_color: META_THEME_COLOR.light,
            icons: [
              { src: '/pwa-192.png', sizes: '192x192', type: 'image/png', purpose: 'any maskable' },
              { src: '/pwa-512.png', sizes: '512x512', type: 'image/png', purpose: 'any maskable' },
            ],
          },
          null,
          2,
        ),
      });
    },
  };
}
