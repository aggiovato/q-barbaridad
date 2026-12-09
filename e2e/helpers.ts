import { expect, type Page } from '@playwright/test';

/** Starts every test on an empty basket and no reservations. */
export async function freshStore(page: Page) {
  await page.goto('/');
  await page.evaluate(() => localStorage.clear());
  await page.reload();
}

/** Clicks until hydration has wired the handler (SSR renders the button first). */
export async function addToOrder(page: Page, name: string) {
  const add = page.getByRole('button', { name: `Añadir ${name} a la cesta` }).first();
  await expect(async () => {
    await add.click();
    await expect(page.getByRole('button', { name: `Añadir uno de ${name}` }).first()).toBeVisible({
      timeout: 500,
    });
  }).toPass();
}

/** The header's basket button, named by its count and total. */
export const basketButton = (page: Page) => page.getByRole('link', { name: /^Mi cesta:/ });

/** Reserves the basket as it is and returns the order number. */
export async function reserve(page: Page) {
  await basketButton(page).click();
  await page.getByRole('link', { name: 'Reservar pedido' }).first().click();
  await page.getByLabel('Nombre').fill('Ana');
  await page.getByLabel('Teléfono móvil').fill('5123 4567');
  await page.getByRole('button', { name: 'Confirmar reserva' }).click();
  await expect(page).toHaveURL(/\/pedido\/QB_\d{4}[A-Z]{2}\?nuevo=1$/);
  return new URL(page.url()).pathname.split('/').pop() ?? '';
}
