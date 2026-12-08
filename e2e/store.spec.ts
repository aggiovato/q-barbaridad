import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => localStorage.clear());
  await page.reload();
});

/** Clicks until hydration has wired the handler (SSR renders the button first). */
async function addToOrder(page: Page, name: string) {
  const add = page.getByRole('button', { name: `Añadir ${name} a la cesta` }).first();
  await expect(async () => {
    await add.click();
    await expect(page.getByRole('button', { name: `Añadir uno de ${name}` }).first()).toBeVisible({
      timeout: 500,
    });
  }).toPass();
}

test('a customer reserves an order and gets a number', async ({ page }) => {
  await addToOrder(page, 'Arroz');
  await page.getByRole('link', { name: /^Mi cesta: 1 artículo/ }).click();
  await expect(page.getByRole('heading', { name: 'Mi cesta', level: 1 })).toBeVisible();
  await page.getByRole('link', { name: 'Reservar pedido' }).first().click();
  await page.getByRole('button', { name: 'Confirmar reserva' }).click();
  await expect(page.getByText('Escribe tu nombre (al menos 2 letras).')).toBeVisible();
  await page.getByLabel('Nombre').fill('Ana');
  await page.getByLabel('Teléfono móvil').fill('5123 4567');
  await page.getByRole('button', { name: 'Confirmar reserva' }).click();
  await expect(page.getByText('Reserva de prueba hecha')).toBeVisible();
  await expect(page).toHaveURL(/\/pedido\/\d{4}\?nuevo=1$/);
});

test('search finds products by name without accents', async ({ page }) => {
  await page.getByRole('searchbox', { name: 'Buscar productos' }).fill('azucar');
  await page.getByRole('button', { name: 'Buscar' }).click();
  await expect(page.getByRole('heading', { name: 'Resultados para «azucar»' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Azúcar refino' })).toBeVisible();
});

test('the order survives a reload', async ({ page }) => {
  await addToOrder(page, 'Arroz');
  await page.reload();
  await expect(page.getByRole('link', { name: /^Mi cesta: 1 artículo/ })).toBeVisible();
});

test('keyboard focus follows the add control and removal can be undone', async ({ page }) => {
  const add = page.getByRole('button', { name: 'Añadir Arroz a la cesta' }).first();
  await expect(async () => {
    await add.focus();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('button', { name: 'Añadir uno de Arroz' }).first()).toBeFocused({
      timeout: 500,
    });
  }).toPass();
  // The count between minus and plus is not focusable: one step back lands on minus.
  await page.keyboard.press('Shift+Tab');
  await expect(
    page.getByRole('button', { name: 'Quitar Arroz de la cesta' }).first(),
  ).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(add).toBeFocused();
  await page.getByRole('button', { name: 'Deshacer' }).click();
  await expect(page.getByRole('link', { name: /^Mi cesta: 1 artículo/ })).toBeVisible();
});

/** A saved basket line, as the store writes it. */
const line = (slug: string, name: string) => ({
  slug,
  name,
  unit: '1 u',
  art: 'generic',
  price: 10000,
  stock: 5,
  quantity: 1,
});

test('a basket line whose product left the catalog can still be removed', async ({ page }) => {
  await page.evaluate(
    (saved) => localStorage.setItem('qb-cart', JSON.stringify(saved)),
    [line('ya-no-existe', 'Producto retirado')],
  );
  await page.goto('/carrito');
  await expect(async () => {
    await page
      .getByRole('button', { name: 'Quitar Producto retirado de la cesta' })
      .first()
      .click();
    await expect(page.getByRole('heading', { name: 'Tu cesta está vacía' })).toBeVisible({
      timeout: 500,
    });
  }).toPass();
});

test('a removal made with the mouse closes its notice by itself', async ({ page, isMobile }) => {
  test.skip(isMobile, 'pointer removal');
  await page.evaluate(
    (saved) => localStorage.setItem('qb-cart', JSON.stringify(saved)),
    [line('arroz', 'Arroz')],
  );
  await page.goto('/carrito');
  const notice = page.getByText('Quitaste Arroz de la cesta');
  await expect(async () => {
    await page.getByRole('button', { name: 'Quitar Arroz de la cesta' }).first().click();
    await expect(notice).toBeVisible({ timeout: 500 });
  }).toPass();
  await expect(notice).toBeHidden({ timeout: 9000 });
});

test('a corrupt saved basket does not break the store', async ({ page }) => {
  await page.evaluate(() => localStorage.setItem('qb-cart', '[null, {"slug": 1}]'));
  await page.goto('/carrito');
  await expect(page.getByRole('heading', { name: 'Tu cesta está vacía' })).toBeVisible();
});

test('a failed reservation takes focus to the first field to fix', async ({ page }) => {
  await addToOrder(page, 'Arroz');
  await page.goto('/reservar');
  await expect(async () => {
    await page.getByRole('button', { name: 'Confirmar reserva' }).click();
    await expect(page.getByLabel('Nombre')).toBeFocused({ timeout: 500 });
  }).toPass();
});

test('a filter keeps the category of a scoped search', async ({ page }) => {
  await page.goto('/catalogo?categoria=aseo&q=jabon');
  // The chip works through its handler: wait for hydration before the one click.
  await page.waitForLoadState('networkidle');
  await page.getByText('Disponibles', { exact: true }).click();
  await expect(page).toHaveURL(/\/catalogo\/aseo\?q=jabon&disponibles=1$/);
  await expect(page.getByRole('heading', { name: 'Resultados para «jabon»' })).toBeVisible();
});

test('offers is a filter of its own', async ({ page }) => {
  await page.goto('/catalogo?ofertas=1');
  await expect(page.getByRole('heading', { name: 'Ofertas de la semana', level: 1 })).toBeVisible();
  await expect(page.getByRole('checkbox', { name: 'Ofertas' })).toBeChecked();
  await expect(page.getByRole('link', { name: 'Arroz', exact: true })).toHaveCount(0);
});

test('the sort select works with the keyboard', async ({ page, isMobile }) => {
  test.skip(isMobile, 'phones keep the native picker');
  await page.goto('/catalogo');
  const sort = page.getByRole('combobox', { name: /Ordenar/ });
  await expect(async () => {
    await sort.focus();
    await page.keyboard.press('ArrowDown');
    await expect(page.getByRole('listbox')).toBeVisible({ timeout: 500 });
  }).toPass();
  await page.keyboard.press('End');
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/orden=precio-desc/);
  await expect(sort).toHaveText(/mayor a menor/);
});

test('sold-out products cannot be added', async ({ page }) => {
  await page.goto('/producto/leche-en-polvo');
  await expect(page.getByText('Agotado por ahora.')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Añadir a la cesta' })).toHaveCount(0);
});

test('on phones the buy and reserve actions stay on screen', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'phone layout');
  await page.goto('/producto/arroz');
  await expect(page.getByRole('button', { name: 'Añadir a la cesta' })).toBeInViewport();
  await expect(async () => {
    await page.getByRole('button', { name: 'Añadir a la cesta' }).click();
    await expect(page.getByRole('link', { name: 'Ver mi cesta' })).toBeInViewport({ timeout: 500 });
  }).toPass();
  await page.getByRole('link', { name: 'Ver mi cesta' }).click();
  await expect(page.getByRole('link', { name: 'Reservar pedido' }).last()).toBeInViewport();
});

test('unknown pages answer 404', async ({ page }) => {
  const response = await page.goto('/no-existe');
  expect(response?.status()).toBe(404);
  await expect(page.getByRole('heading', { name: '¡Qué barbaridad!' })).toBeVisible();
});

const PAGES = [
  '/',
  '/catalogo/alimentos',
  '/producto/cafe-molido',
  '/carrito',
  '/pedido',
  '/reservar',
];

for (const width of [320, 375, 768, 1024, 1440]) {
  test(`no horizontal overflow at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    // A filled basket: its lines are the widest rows on the basket page.
    await page.evaluate(() =>
      localStorage.setItem(
        'qb-cart',
        JSON.stringify([
          {
            slug: 'cafe-molido',
            name: 'Café molido',
            unit: '250 g',
            art: 'coffee',
            price: 120000,
            stock: 3,
            quantity: 3,
          },
        ]),
      ),
    );
    for (const path of PAGES) {
      await page.goto(path);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      expect(overflow, path).toBe(0);
    }
  });
}

// Light only for now (the store pins data-theme="light"); the OS preference must not leak in.
for (const colorScheme of ['light', 'dark'] as const) {
  test(`no axe violations with the OS in ${colorScheme}`, async ({ page }) => {
    // Reduced motion: axe must read settled colours, not a colour transition.
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
    await addToOrder(page, 'Arroz');
    for (const path of PAGES) {
      await page.goto(path);
      // Entrances (bars, swaps) still fade with reduced motion, and the basket bars mount only after
      // hydration: wait for both before reading colours.
      await page.waitForLoadState('networkidle');
      await expect
        .poll(() =>
          page.evaluate(
            () =>
              document.getAnimations({ subtree: true }).filter((a) => a.playState === 'running')
                .length,
          ),
        )
        .toBe(0);
      const results = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag22aa'])
        .analyze();
      expect(results.violations, path).toEqual([]);
    }
  });
}
