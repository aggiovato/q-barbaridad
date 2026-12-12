import type { ReactNode } from 'react';
import { render } from '@testing-library/react';
import { createRoutesStub } from 'react-router';
import {
  CategoryRow as CategorySchema,
  ProductRow as ProductSchema,
  SaleRow as SaleSchema,
} from '@qb/contracts';
import { db, wipeLocalData, writeMeta } from '../db/database';
import type { CategoryRow, ProductRow, SaleRow, SettingsRow } from '../db/db.types';
import { fakeApi, id, PRODUCT } from './fake-api';

/**
 * What the ERP's component and hook specs share: rows the contracts accept, a device copy seeded
 * with them, and a screen mounted in a data router (as the app runs, `useBlocker` included).
 */

type Overrides<T> = Partial<Record<keyof T, unknown>>;

export const FOOD = id(900);
export const HOME = id(901);

export const category = (overrides: Overrides<CategoryRow> = {}): CategoryRow =>
  CategorySchema.parse({
    id: FOOD,
    name: 'Alimentos',
    slug: 'alimentos',
    sort: 0,
    online: true,
    ...overrides,
  });

export const product = (overrides: Overrides<ProductRow> = {}): ProductRow =>
  ProductSchema.parse({ ...PRODUCT, categoryId: FOOD, ...overrides });

export const sale = (overrides: Overrides<SaleRow> = {}): SaleRow =>
  SaleSchema.parse({
    id: id(500),
    soldAt: Date.now(),
    day: 20261212,
    total: 26000,
    byUser: id(1),
    voided: null,
    lines: [{ productId: PRODUCT.id, name: 'Arroz', qty: 1000, unitPrice: 26000, amount: 26000 }],
    ...overrides,
  });

export const SETTINGS: SettingsRow = {
  shopName: 'Q’Barbaridad',
  timeZone: 'America/Havana',
  minMarginBp: 0,
  orderHoldMinutes: 120,
  fullDayFee: null,
  deliveryFee: null,
} as SettingsRow;

/**
 * A device copy holding just these rows, and no server: every request fails as offline, so a
 * command recorded by a spec stays in the outbox («Por enviar») instead of reaching a network.
 */
export async function seed({
  products = [],
  categories = [category(), category({ id: HOME, name: 'Hogar', slug: 'hogar', sort: 1 })],
  sales = [],
  settings = SETTINGS,
}: {
  products?: ProductRow[];
  categories?: CategoryRow[];
  sales?: SaleRow[];
  settings?: SettingsRow;
} = {}) {
  fakeApi(() => 'offline');
  await wipeLocalData();
  await db.categories.bulkPut(categories);
  await db.products.bulkPut(products);
  await db.sales.bulkPut(sales);
  await writeMeta('settings', settings);
}

/**
 * Mounts `element` at `path` in a memory data router, with stand-ins for the screens it links
 * to (each says where it is), so a spec can check where a link or a save leads.
 */
export function renderAt(
  path: string,
  element: ReactNode,
  { pattern = path, also = [] as string[] } = {},
) {
  const Stub = createRoutesStub([
    { path: pattern, Component: () => element },
    ...also.map((to) => ({ path: to, Component: () => <p>En {to}</p> })),
  ]);
  return render(<Stub initialEntries={[path]} />);
}
