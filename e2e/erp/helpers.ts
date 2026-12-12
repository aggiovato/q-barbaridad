import { expect, type Page } from '@playwright/test';

/**
 * The e2e users of the ERP's test database (apps/api/scripts/e2e-db.mjs): test values for that
 * local database only.
 */
export const ACCOUNTS = {
  owner: { username: 'dueno', password: 'dueno-e2e-2026' },
  staff: { username: 'dependiente', password: 'dependiente-e2e-2026' },
} as const;

/** A demo product's id in the test database (the seed's fixed ids). */
export const DEMO_PRODUCT = '019b0000-0000-7000-8000-bb0000000001';

/** Signs in and waits for the first sync to bring the catalogue. */
export async function signIn(page: Page, role: keyof typeof ACCOUNTS) {
  await page.goto('/');
  await page.getByLabel('Usuario').fill(ACCOUNTS[role].username);
  await page.getByLabel('Contraseña').fill(ACCOUNTS[role].password);
  await page.getByRole('button', { name: 'Entrar' }).click();
  await page.waitForURL('**/vender');
  await expect(page.getByRole('button', { name: /^Lápiz HB/ })).toBeVisible({ timeout: 15_000 });
}

/** Whether this run is the phone project (touch, the sale in a bottom bar and a sheet). */
export const onPhone = (page: Page) => (page.viewportSize()?.width ?? 1280) < 768;

/**
 * Picks an option in a `Select`: a native select on touch, a listbox with a mouse, as the
 * component does.
 */
export async function choose(page: Page, label: RegExp, option: string) {
  const native = page.locator('select').filter({ has: page.getByRole('option', { name: option }) });
  if (await native.count()) {
    await native.first().selectOption({ label: option });
    return;
  }
  await page.getByRole('combobox', { name: label }).click();
  await page.getByRole('option', { name: option }).click();
}
