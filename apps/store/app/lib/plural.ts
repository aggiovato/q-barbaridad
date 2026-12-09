const rules = new Intl.PluralRules('es');

/** A count with its noun in the right number: `plural(1, 'artículo', 'artículos')` → «1 artículo». */
export function plural(count: number, one: string, other: string): string {
  return `${count} ${rules.select(count) === 'one' ? one : other}`;
}

/** «1 artículo», «3 artículos»: units in a basket or an order. */
export const countItems = (count: number) => plural(count, 'artículo', 'artículos');

/** «1 producto», «3 productos»: distinct products in a list. */
export const countProducts = (count: number) => plural(count, 'producto', 'productos');
