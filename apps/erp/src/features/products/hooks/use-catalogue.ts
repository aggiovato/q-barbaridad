import { useLiveQuery } from 'dexie-react-hooks';
import type { Command } from '@qb/contracts';
import { basisPoints } from '@qb/domain';
import { db, readMeta } from '../../../db/database';
import type { CategoryRow, ProductRow } from '../../../db/db.types';

export interface Catalogue {
  products: ProductRow[];
  categories: CategoryRow[];
  /** Product ids with a change still waiting to reach the server. */
  pending: ReadonlySet<string>;
  /** Product ids whose latest change the server refused, with why (its code). */
  refused: ReadonlyMap<string, string>;
  minMarginBp: ReturnType<typeof basisPoints>;
  /** The shop's name as the store shows it, for the search preview. */
  shopName: string;
}

const PRODUCT_COMMANDS = new Set(['product.create', 'product.edit', 'product.lifecycle']);

/** The product a command changes, if it is one of the product commands. */
const productOf = (command: Command) =>
  PRODUCT_COMMANDS.has(command.type) && 'productId' in command.payload
    ? command.payload.productId
    : undefined;

/** The device's catalogue, live: every product and category, what is unsent, the shop's rules. */
export function useCatalogue(): Catalogue | undefined {
  return useLiveQuery(async () => {
    const [products, categories, outbox, rejected, settings] = await Promise.all([
      db.products.toArray(),
      db.categories.orderBy('sort').toArray(),
      db.outbox.toArray(),
      db.rejected.orderBy('at').toArray(),
      readMeta('settings'),
    ]);
    // Later entries win: the latest refusal of a product is the one shown.
    const refused = new Map(
      rejected.flatMap(({ command, code }) => {
        const id = productOf(command);
        return id ? [[id, code] as const] : [];
      }),
    );
    const pending = new Set(outbox.flatMap(({ command }) => productOf(command) ?? []));
    return {
      products,
      categories,
      pending,
      refused,
      minMarginBp: basisPoints(settings?.minMarginBp ?? 0),
      shopName: settings?.shopName ?? 'Q’Barbaridad',
    };
  }, []);
}
