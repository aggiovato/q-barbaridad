import { gzipSync } from 'node:zlib';
import { expect, test } from '@playwright/test';

/**
 * First-load budgets per route (gzip), from `.claude/rules/quality.md`: everything a page's HTML
 * loads before it is interactive (module preloads, scripts and stylesheets). The figures go to the
 * report, so a change that grows them is visible even while it fits.
 */
const BUDGET = { js: 140 * 1024, css: 15 * 1024 };

const ROUTES = ['/', '/catalogo', '/producto/arroz', '/carrito', '/reservar', '/pedido'];

const ASSET =
  /<(?:link[^>]+href|script[^>]+src)="(\/assets\/[^"]+\.(?:js|css))"|import\("(\/assets\/[^"]+\.js)"\)/g;

test.describe('first-load budgets', () => {
  test.skip(({ isMobile }) => isMobile, 'the same assets load on every device');

  for (const route of ROUTES) {
    test(`${route} fits the budgets`, async ({ request }, info) => {
      const html = await (await request.get(route)).text();
      const assets = new Set(
        [...html.matchAll(ASSET)].flatMap((match) => match[1] ?? match[2] ?? []),
      );
      const size = { js: 0, css: 0 };
      for (const asset of assets) {
        const body = await (await request.get(asset)).body();
        size[asset.endsWith('.css') ? 'css' : 'js'] += gzipSync(body).length;
      }
      const kb = (bytes: number) => `${(bytes / 1024).toFixed(1)} kB`;
      info.annotations.push({
        type: 'budget',
        description: `JS ${kb(size.js)} / ${kb(BUDGET.js)} · CSS ${kb(size.css)} / ${kb(BUDGET.css)}`,
      });
      expect(assets.size, 'the page loads its assets').toBeGreaterThan(0);
      expect(size.js, `JS on ${route}`).toBeLessThanOrEqual(BUDGET.js);
      expect(size.css, `CSS on ${route}`).toBeLessThanOrEqual(BUDGET.css);
    });
  }
});
