import { expect, test } from '@playwright/test';
import { addToOrder, basketButton, freshStore, reserve } from './helpers';

test.beforeEach(async ({ page }) => {
  await freshStore(page);
});

test.describe('product page', () => {
  test('an offer shows its sticker, the old price and the saving', async ({ page }) => {
    await page.goto('/producto/cafe-molido');
    await expect(page.getByRole('heading', { name: 'Café molido', level: 1 })).toBeVisible();
    await expect(page.getByText('11 % de descuento')).toBeAttached();
    await expect(page.getByText('Ahorras 150 CUP')).toBeVisible();
    await expect(page.getByText('Quedan 3', { exact: true })).toBeVisible();
  });

  test('the stepper stops at the stock and says so', async ({ page }) => {
    await page.goto('/producto/cafe-molido');
    const add = page.getByRole('button', { name: 'Añadir a la cesta' }).first();
    await expect(async () => {
      await add.click();
      await expect(page.getByText('1 artículo').first()).toBeAttached({ timeout: 500 });
    }).toPass();
    const plus = page.getByRole('button', { name: 'Añadir uno de Café molido' }).first();
    await plus.click();
    await plus.click();
    await expect(plus).toBeDisabled();
    await expect(page.getByText('Tienes todas las unidades')).toBeVisible();
    await expect(basketButton(page)).toHaveAccessibleName(/3 artículos, 3\.600 CUP$/);
  });

  test('an unknown product answers 404', async ({ page }) => {
    const response = await page.goto('/producto/no-existe');
    expect(response?.status()).toBe(404);
  });
});

test.describe('catalog', () => {
  test('an unknown category answers 404', async ({ page }) => {
    const response = await page.goto('/catalogo/no-existe');
    expect(response?.status()).toBe(404);
  });

  test('a search that finds nothing in a category leads to the whole catalog', async ({ page }) => {
    await page.goto('/catalogo/alimentos?q=jabon');
    await expect(
      page.getByRole('heading', { name: 'No encontramos «jabon» en Alimentos' }),
    ).toBeVisible();
    await page.getByRole('link', { name: /Buscar en todo el catálogo/ }).click();
    await expect(page).toHaveURL(/\/catalogo\?q=jabon$/);
    await expect(page.getByRole('link', { name: 'Jabón de baño' })).toBeVisible();
  });

  test('a search that finds nothing suggests words that do', async ({ page }) => {
    await page.goto('/catalogo?q=zzz');
    await page.getByRole('link', { name: 'café', exact: true }).click();
    await expect(page.getByRole('heading', { name: 'Resultados para «café»' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Café molido' })).toBeVisible();
  });

  test('prices sort both ways', async ({ page }) => {
    const prices = async () =>
      (
        await page
          .getByRole('main')
          .getByText(/^\d[\d.]* CUP$/)
          .allTextContents()
      ).map((text) => Number(text.replace(/\D/g, '')));
    await page.goto('/catalogo/papeleria?orden=precio-asc');
    const up = await prices();
    expect(up.length).toBeGreaterThan(1);
    expect(up).toEqual([...up].sort((a, b) => a - b));
    await page.goto('/catalogo/papeleria?orden=precio-desc');
    const down = await prices();
    expect(down).toEqual([...down].sort((a, b) => b - a));
  });

  test('Back returns to the search with its query', async ({ page }) => {
    await page.goto('/catalogo?q=jabon');
    await page.getByRole('link', { name: 'Jabón de baño' }).first().click();
    await expect(page.getByRole('heading', { name: 'Jabón de baño', level: 1 })).toBeVisible();
    await page.goBack();
    await expect(page.getByRole('heading', { name: 'Resultados para «jabon»' })).toBeVisible();
    await expect(page.getByRole('searchbox', { name: 'Buscar productos' })).toHaveValue('jabon');
  });
});

test.describe('search', () => {
  test('«/» jumps to the search field', async ({ page, isMobile }) => {
    test.skip(isMobile, 'a keyboard shortcut');
    await page.getByRole('heading', { level: 1 }).click();
    await expect(async () => {
      await page.keyboard.press('/');
      await expect(page.getByRole('searchbox', { name: 'Buscar productos' })).toBeFocused({
        timeout: 500,
      });
    }).toPass();
  });

  test('on a phone a search covers the whole catalog', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'the scope is hidden on phones');
    await page.goto('/catalogo?categoria=alimentos');
    await page.getByRole('searchbox', { name: 'Buscar productos' }).fill('jabon');
    await page.getByRole('button', { name: 'Buscar' }).click();
    await expect(page).toHaveURL(/\/catalogo\?q=jabon$/);
    await expect(page.getByRole('link', { name: 'Jabón de baño' })).toBeVisible();
  });
});

test.describe('basket', () => {
  test('the header, the basket page and its total agree', async ({ page }) => {
    await page.goto('/catalogo');
    await addToOrder(page, 'Arroz');
    await page.getByRole('button', { name: 'Añadir uno de Arroz' }).first().click();
    await addToOrder(page, 'Jabón de baño');
    await expect(basketButton(page)).toHaveAccessibleName('Mi cesta: 3 artículos, 670 CUP');
    await basketButton(page).click();
    await expect(page.getByRole('heading', { name: 'Mi cesta', level: 1 })).toBeVisible();
    await expect(
      page.getByRole('region', { name: 'Productos de la cesta' }).getByRole('listitem'),
    ).toHaveCount(2);
    await expect(page.getByRole('region', { name: 'Resumen' }).getByText('670 CUP')).toBeVisible();
  });

  test('another tab sees the basket change', async ({ page, context }) => {
    const other = await context.newPage();
    await other.goto('/');
    await addToOrder(page, 'Arroz');
    await expect(basketButton(other)).toHaveAccessibleName(/^Mi cesta: 1 artículo,/);
    await other.close();
  });
});

test.describe('reservation', () => {
  test('a phone that is not a Cuban mobile is refused with the way to fix it', async ({ page }) => {
    await addToOrder(page, 'Arroz');
    await page.goto('/reservar');
    await page.getByLabel('Nombre').fill('Ana');
    await page.getByLabel('Teléfono móvil').fill('7123 4567');
    await page.getByRole('button', { name: 'Confirmar reserva' }).click();
    await expect(page.getByLabel('Teléfono móvil')).toBeFocused();
    await expect(page.getByLabel('Teléfono móvil')).toHaveAttribute('aria-invalid', 'true');
  });

  test('reserving empties the basket and keeps the order on this device', async ({ page }) => {
    await addToOrder(page, 'Arroz');
    const number = await reserve(page);
    await expect(page.getByText(number).first()).toBeVisible();
    await expect(basketButton(page)).toHaveAccessibleName(/^Mi cesta: 0 artículos/);

    await page.goto('/pedido');
    await page.getByRole('link', { name: new RegExp(`^${number}`) }).click();
    await expect(page).toHaveURL(`/pedido/${number}`);
    await expect(page.getByText('Arroz').first()).toBeVisible();
  });

  test('the number can be copied', async ({ page, context }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await addToOrder(page, 'Arroz');
    const number = await reserve(page);
    await page.getByRole('button', { name: 'Copiar número' }).click();
    await expect(page.getByRole('button', { name: 'Copiado' })).toBeVisible();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(number);
  });
});

test.describe('order lookup', () => {
  test('asks for a number in the order code format', async ({ page }) => {
    await page.goto('/pedido');
    const field = page.getByRole('textbox', { name: 'Número de pedido' });
    await expect(async () => {
      await field.fill('12');
      await page.getByRole('button', { name: 'Consultar' }).click();
      await expect(
        page.getByText('Escribe el número como aparece al reservar, por ejemplo QB_0001AA.'),
      ).toBeVisible({
        timeout: 500,
      });
    }).toPass();
    await expect(field).toHaveAttribute('aria-invalid', 'true');
  });

  test('an unknown number says so and offers another try', async ({ page }) => {
    await page.goto('/pedido');
    await expect(async () => {
      await page.getByRole('textbox', { name: 'Número de pedido' }).fill('qb 9999 zz');
      await page.getByRole('button', { name: 'Consultar' }).click();
      await expect(page).toHaveURL('/pedido/QB_9999ZZ', { timeout: 500 });
    }).toPass();
    await expect(
      page.getByRole('heading', { name: 'No encontramos el pedido QB_9999ZZ' }),
    ).toBeVisible();
    await page.getByRole('link', { name: 'Probar otro número' }).click();
    await expect(page.getByRole('heading', { name: 'Consultar mi pedido' })).toBeVisible();
  });
});

test('the demo store asks search engines not to index it', async ({ page }) => {
  const response = await page.goto('/catalogo');
  expect(response?.headers()['x-robots-tag']).toBe('noindex, nofollow');
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex, nofollow');
});

test('the first product added on a phone flies into the basket bar', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'the basket bar is the phone’s');
  // Scrolled down, so the header's basket is off screen and only the new bar can catch it.
  await page.goto('/catalogo');
  const add = page.getByRole('button', { name: 'Añadir Lavaplatos a la cesta' });
  await add.scrollIntoViewIfNeeded();
  await expect(page.locator('[data-basket-target="header"]')).not.toBeInViewport();
  await expect(async () => {
    await add.click();
    await expect(page.locator('[data-basket-target="bar"]')).toBeVisible({ timeout: 500 });
  }).toPass();
  // The thrown copy of the art is a fixed element on top of the page while it flies.
  await expect
    .poll(() =>
      page.evaluate(() =>
        [...document.body.children].some(
          (el) => el instanceof HTMLElement && el.style.zIndex === '60',
        ),
      ),
    )
    .toBe(true);
});
