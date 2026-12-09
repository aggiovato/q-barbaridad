import type { Api } from './harness';

/** A small range for the store's specs: rice by the pound, soap by the unit (on offer), a retired one. */
export const RICE = '019afb3c-0000-7000-8000-00000000a001';
export const SOAP = '019afb3c-0000-7000-8000-00000000a002';
export const RETIRED = '019afb3c-0000-7000-8000-00000000a003';

export async function seedProducts(api: Api) {
  const product = (
    id: string,
    name: string,
    unit: string,
    price: number,
    offer: number | null,
    stock: number,
    lifecycle = 'active',
  ) =>
    api.db
      .prepare(
        `INSERT INTO products (id, name, slug, unit, lifecycle, average_cost_cents, last_cost_cents, price_cents,
           offer_price_cents, stock_on_hand_milli, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, 100, 100, ?, ?, ?, 0, 0)`,
      )
      .bind(id, name, name.toLowerCase(), unit, lifecycle, price, offer, stock);
  await api.db.batch([
    product(RICE, 'Arroz', 'lb', 26000, null, 10_000),
    product(SOAP, 'Jabón', 'u', 12000, 10000, 1000),
    product(RETIRED, 'Viejo', 'u', 500, null, 5000, 'retired'),
  ]);
}
