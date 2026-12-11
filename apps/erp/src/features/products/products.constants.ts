/** Where the store lives, for the address a product gets and its search preview. */
export const STORE_HOST = 'qb-store.aggiovato.dev';

/** How each sale unit reads in the form. */
export const UNIT_OPTIONS = [
  { value: 'u', label: 'Por unidad o paquete (u)' },
  { value: 'lb', label: 'Por libra (lb)' },
  { value: 'kg', label: 'Por kilo (kg)' },
  { value: 'l', label: 'Por litro (l)' },
] as const;
