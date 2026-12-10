import { existsSync, readFileSync, readdirSync } from 'node:fs';
import type { Plugin } from 'vite';

/** The packshot art (`ProductArt`), kept once here and served by both apps. */
const ART_DIR = new URL('./art/', import.meta.url);
const ART_FILE = /^[a-z0-9-]+-(256|512)\.webp$/;

/**
 * Serves the shared packshot art at `/art/<key>-<size>.webp`, as `ProductArt` expects: from this
 * package in development, and copied into the client build (so the ERP's service worker can
 * precache it). An app's own `public/art/` keeps serving its other images beside it.
 */
export function sharedArt(): Plugin {
  return {
    name: 'qb:shared-art',
    configureServer(server) {
      server.middlewares.use('/art', (req, res, next) => {
        const name = new URL(req.url ?? '/', 'http://art').pathname.slice(1);
        const file = new URL(name, ART_DIR);
        if (!ART_FILE.test(name) || !existsSync(file)) return next();
        res.setHeader('Content-Type', 'image/webp');
        res.end(readFileSync(file));
      });
    },
    generateBundle() {
      // A server build (the store's SSR) never serves images.
      if (this.environment.name !== 'client') return;
      for (const name of readdirSync(ART_DIR)) {
        if (ART_FILE.test(name)) {
          this.emitFile({
            type: 'asset',
            fileName: `art/${name}`,
            source: readFileSync(new URL(name, ART_DIR)),
          });
        }
      }
    },
  };
}
