import { useLiveQuery } from 'dexie-react-hooks';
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
    const refused = new Map<string, string>();
    for (const { command, code } of rejected) {
      if (PRODUCT_COMMANDS.has(command.type) && 'productId' in command.payload) {
        refused.set(command.payload.productId, code);
      }
    }
    const pending = new Set<string>();
    for (const { command } of outbox) {
      if (PRODUCT_COMMANDS.has(command.type) && 'productId' in command.payload) {
        pending.add(command.payload.productId);
      }
    }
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
