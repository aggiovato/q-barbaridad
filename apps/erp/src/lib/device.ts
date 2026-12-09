import { uuidv7 } from '@qb/contracts';

const KEY = 'qb-device';

/**
 * This browser's id for the server: sessions and every command carry it. Made once and kept in
 * localStorage, apart from the shop's data, so signing out does not make a new device.
 */
export function deviceId(): string {
  const stored = localStorage.getItem(KEY);
  if (stored) return stored;
  const id = uuidv7();
  localStorage.setItem(KEY, id);
  return id;
}

/** A name the owner recognises in the list of devices: «Android · Chrome». */
export function deviceLabel(userAgent = navigator.userAgent): string {
  const system = [
    ['Android', /Android/],
    ['iPhone', /iPhone/],
    ['iPad', /iPad/],
    ['Windows', /Windows/],
    ['Mac', /Macintosh/],
    ['Linux', /Linux/],
  ] as const satisfies ReadonlyArray<readonly [string, RegExp]>;
  const browser = [
    ['Edge', /Edg\//],
    ['Chrome', /Chrome\//],
    ['Firefox', /Firefox\//],
    ['Safari', /Safari\//],
  ] as const satisfies ReadonlyArray<readonly [string, RegExp]>;
  const pick = (list: ReadonlyArray<readonly [string, RegExp]>) =>
    list.find(([, pattern]) => pattern.test(userAgent))?.[0];
  return [pick(system), pick(browser)].filter(Boolean).join(' · ') || 'Navegador';
}
