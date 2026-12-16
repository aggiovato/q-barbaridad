import { AxeBuilder } from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { choose, DEMO_PRODUCT, onPhone, photoFile, signIn } from './helpers';

/** Rings up one «Lápiz HB» and charges it exactly. */
async function sellOnePencil(page: Page) {
  await page.getByRole('button', { name: /^Lápiz HB/ }).click();
  if (onPhone(page)) await page.getByRole('button', { name: /Ver venta/ }).click();
  await page.getByRole('button', { name: 'Cobrar', exact: true }).click();
  await page.getByRole('button', { name: 'Exacto' }).click();
  await page.getByRole('button', { name: 'Confirmar venta' }).click();
  await expect(page.getByRole('heading', { name: 'Venta registrada' })).toBeVisible();
  await page.getByRole('button', { name: 'Nueva venta' }).click();
}

test('a sale made offline waits on the device and reaches the server when the connection is back', async ({
  page,
  browser,
}) => {
  await signIn(page, 'owner');
  await page.context().setOffline(true);
  await sellOnePencil(page);

  await page.getByRole('link', { name: /^Ventas de hoy/ }).click();
  await expect(page.getByText('Por enviar', { exact: true }).first()).toBeVisible();

  await page.context().setOffline(false);
  await expect(page.getByText('Por enviar', { exact: true })).toHaveCount(0, { timeout: 20_000 });

  // A device that signs in afresh pulls it from the server.
  const other = await browser.newPage();
  await signIn(other, 'owner');
  await other.goto('/vender/hoy');
  await expect(other.getByText(/^Lápiz HB/).first()).toBeVisible({ timeout: 15_000 });
  await other.close();
});

test('the owner adds a product, which is sent and listed', async ({ page }, info) => {
  const name = `Galletas e2e ${info.project.name}`;
  await signIn(page, 'owner');
  await page.goto('/productos');
  await page.getByRole('link', { name: /^Nuevo/ }).click();
  await page.getByLabel('Nombre').fill(name);
  await choose(page, /^Categoría/, 'Alimentos');
  await page.getByLabel('Costo (CUP)').fill('100');
  await page.getByLabel('Precio (CUP)').fill('150');
  await page.getByLabel(/^Hay ahora/).fill('12');
  await page.getByRole('button', { name: /^Crear/ }).click();

  await expect(page).toHaveURL(/\/productos$/);
  await expect(page.getByText(`Creaste «${name}»`)).toBeVisible();
  await page.getByRole('searchbox', { name: 'Buscar productos' }).fill(name);
  await expect(page.getByRole('link', { name }).first()).toBeVisible();
  await expect(page.getByText('Por enviar', { exact: true })).toHaveCount(0, { timeout: 20_000 });
});

test('the owner gives a product a photo, made small here and served back by the API', async ({
  page,
}) => {
  await signIn(page, 'owner');
  await page.goto(`/productos/${DEMO_PRODUCT}`);
  await page.getByRole('button', { name: /^Cambiar la imagen/ }).click();
  // The other project may have given it one already: then the control says so.
  await page.getByLabel(/^(Hacer o subir una foto|Cambiar la foto)$/).setInputFiles(photoFile());
  await expect(page.getByRole('heading', { name: 'Imagen del producto' })).toHaveCount(0);
  await page.getByRole('button', { name: /^Guardar/ }).click();
  await expect(page).toHaveURL(/\/productos$/);
  await expect(page.getByText('Por enviar', { exact: true })).toHaveCount(0, { timeout: 20_000 });

  // After the sync the row's photo is the server's, both sizes, and it loads.
  const photo = page.locator('img[srcset*="/images/products/"]:visible').first();
  await expect(photo).toHaveAttribute(
    'src',
    /^http:\/\/localhost:8788\/images\/products\/.+-512$/,
    {
      timeout: 20_000,
    },
  );
  // Lazy: it loads once in view.
  await photo.scrollIntoViewIfNeeded();
  await expect
    .poll(() => photo.evaluate((img: HTMLImageElement) => (img.complete ? img.naturalWidth : 0)))
    .toBeGreaterThan(0);
});

test('«Inicio» sums up the day, and the tabs move between sections', async ({ page }) => {
  await signIn(page, 'owner');
  // Other tests sell on the same database: read the day before and after one more pencil.
  const day = page.getByRole('region', { name: 'Hoy llevas' });
  const totalOf = async () => {
    await page.goto('/');
    const text = (await day.getByText(/ CUP$/).first().textContent()) ?? '';
    return Number(text.replace(/\D/g, ''));
  };
  const before = await totalOf();
  await page.goto('/vender');
  await sellOnePencil(page);
  await expect.poll(totalOf).toBe(before + 40);
  await expect(page.getByRole('region', { name: 'Lo que más sale hoy' })).toContainText('Lápiz HB');
  if (onPhone(page)) {
    // The logo leads home; the tabs carry the sections.
    await page.getByRole('link', { name: 'Productos' }).click();
    await expect(page).toHaveURL(/\/productos$/);
    await page.getByRole('link', { name: 'Q’Barbaridad, inicio' }).click();
  } else {
    await page
      .getByRole('navigation', { name: 'Secciones' })
      .getByRole('link', { name: 'Productos' })
      .click();
    await expect(page).toHaveURL(/\/productos$/);
    await page
      .getByRole('navigation', { name: 'Secciones' })
      .getByRole('link', { name: 'Inicio' })
      .click();
  }
  await expect(page).toHaveURL(/\/$/);
  await expect(day).toBeVisible();
});

test('the assistant reads the catalogue but cannot change it', async ({ page }) => {
  await signIn(page, 'staff');
  await page.goto('/productos');
  await expect(page.getByRole('searchbox', { name: 'Buscar productos' })).toBeVisible();
  await expect(page.getByRole('link', { name: /^Nuevo/ })).toHaveCount(0);
  await expect(page.getByText('Margen', { exact: true })).toHaveCount(0);
  await page.goto('/productos/nuevo');
  await expect(page).toHaveURL(/\/productos$/);
});

test('leaving a product with changes unsaved asks first', async ({ page }) => {
  await signIn(page, 'owner');
  await page.goto(`/productos/${DEMO_PRODUCT}`);
  await page.getByLabel('Precio (CUP)').fill('999');
  await page.getByRole('link', { name: 'Volver a Productos' }).click();
  await expect(page.getByRole('heading', { name: '¿Descartar los cambios?' })).toBeVisible();
  await page.getByRole('button', { name: 'Seguir editando' }).click();
  await expect(page).toHaveURL(new RegExp(DEMO_PRODUCT));
});

const SCREENS = ['/', '/vender', '/vender/hoy', '/productos', `/productos/${DEMO_PRODUCT}`, '/mas'];

for (const colorScheme of ['light', 'dark'] as const) {
  test(`every screen in ${colorScheme}: no axe violations, no sideways scroll`, async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
    // The sign-in screen first, signed out.
    await page.goto('/');
    await expect(page.getByRole('button', { name: 'Entrar' })).toBeVisible();
    expect(
      (await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag22aa']).analyze())
        .violations,
    ).toEqual([]);

    await signIn(page, 'owner');
    for (const path of SCREENS) {
      await page.goto(path);
      await expect(page.locator('h1')).toHaveCount(1);
      await page.waitForLoadState('networkidle');
      // At most the window's width: the scrollbar's gutter stays reserved (dialogs lock the
      // scroll), so on desktop the page can be a scrollbar narrower than the window.
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      expect(overflow, path).toBeLessThanOrEqual(0);
      const results = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag22aa'])
        .analyze();
      expect(results.violations, path).toEqual([]);
    }
  });
}
