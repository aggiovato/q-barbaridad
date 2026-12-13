import { expect, test, type Page } from '@playwright/test';
import { addToOrder, freshStore } from './helpers';

/** Waits until the service worker controls the page (it takes over on its first visit). */
async function controlled(page: Page) {
  await page.evaluate(() => navigator.serviceWorker.ready);
  await expect
    .poll(() => page.evaluate(() => navigator.serviceWorker.controller !== null))
    .toBe(true);
}

test('the store installs as an app: a manifest with the shop name and icons', async ({
  page,
  request,
}) => {
  await page.goto('/');
  const href = await page.locator('link[rel="manifest"]').getAttribute('href');
  expect(href).toBe('/manifest.webmanifest');
  const manifest = (await (await request.get(href ?? '')).json()) as {
    name: string;
    start_url: string;
    display: string;
    icons: { src: string; sizes: string }[];
  };
  expect(manifest).toMatchObject({ name: "Q'Barbaridad", start_url: '/', display: 'standalone' });
  for (const icon of manifest.icons) {
    expect((await request.get(icon.src)).ok()).toBe(true);
  }
});

test('a page already seen opens without a connection, saying so and when its prices are from', async ({
  page,
  context,
}) => {
  await page.goto('/catalogo/alimentos');
  await controlled(page);
  // Seen once more under the worker, so it keeps this page.
  await page.reload();
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();

  await context.setOffline(true);
  await page.reload();
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(page.getByRole('status').filter({ hasText: 'Sin conexión.' })).toContainText(
    /precios del/,
  );

  await context.setOffline(false);
  await page.reload();
  await expect(page.getByText('Sin conexión.')).toHaveCount(0);
});

test('reserving waits for a connection, and the basket stays', async ({ page, context }) => {
  await freshStore(page);
  await addToOrder(page, 'Arroz');
  await page.goto('/reservar');
  await expect(page.getByRole('button', { name: 'Confirmar reserva' })).toBeEnabled();

  await context.setOffline(true);
  await expect(
    page.getByText('Para reservar hace falta conexión.', { exact: false }),
  ).toBeVisible();
  await expect(page.getByRole('button', { name: 'Confirmar reserva' })).toBeDisabled();

  await context.setOffline(false);
  await expect(page.getByRole('button', { name: 'Confirmar reserva' })).toBeEnabled();
});
