import { deflateSync } from 'node:zlib';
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

/** Signs in (landing on «Inicio»), then opens «Vender» once the first sync has brought the catalogue. */
export async function signIn(page: Page, role: keyof typeof ACCOUNTS) {
  await page.goto('/');
  await page.getByLabel('Usuario').fill(ACCOUNTS[role].username);
  await page.getByLabel('Contraseña').fill(ACCOUNTS[role].password);
  await page.getByRole('button', { name: 'Entrar' }).click();
  await page.waitForURL((url) => url.pathname === '/');
  await expect(page.getByRole('region', { name: 'Hoy llevas' })).toBeVisible();
  await page.goto('/vender');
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

const crcTable = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
const crc32 = (bytes: Buffer) => {
  let c = 0xffffffff;
  for (const byte of bytes) c = (crcTable[(c ^ byte) & 0xff] ?? 0) ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
};
const chunk = (type: string, data: Buffer) => {
  const body = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body));
  return Buffer.concat([length, body, crc]);
};

/**
 * A real photo for the camera's place: a 900 × 600 PNG in two halves (orange, teal), so the
 * square crop and both sizes are made by the browser as on a phone.
 */
export function photoFile() {
  const [width, height] = [900, 600];
  const header = Buffer.alloc(13);
  header.writeUInt32BE(width, 0);
  header.writeUInt32BE(height, 4);
  header.set([8, 2, 0, 0, 0], 8);
  const row = Buffer.alloc(1 + width * 3);
  for (let x = 0; x < width; x++)
    row.set(x < width / 2 ? [240, 125, 50] : [30, 125, 115], 1 + x * 3);
  const pixels = deflateSync(Buffer.concat(Array.from({ length: height }, () => row)));
  const buffer = Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', header),
    chunk('IDAT', pixels),
    chunk('IEND', Buffer.alloc(0)),
  ]);
  return { name: 'foto.png', mimeType: 'image/png', buffer };
}
