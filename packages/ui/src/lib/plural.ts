const rules = new Intl.PluralRules('es');

/** A count with its noun in the right number: `plural(1, 'artículo', 'artículos')` → «1 artículo». */
export function plural(count: number, one: string, other: string): string {
  return `${count} ${rules.select(count) === 'one' ? one : other}`;
}
