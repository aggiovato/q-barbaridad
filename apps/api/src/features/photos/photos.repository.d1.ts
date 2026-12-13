import { products } from '@qb/db';
import { and, eq, sql } from 'drizzle-orm';
import { abortUnlessChanged, isGuardFailure } from '../../lib/batch-guard';
import { ChangedEntity, logChange } from '../../lib/change-log';
import type { Database } from '../../lib/db';
import { PHOTO_FIELD } from './photos.constants';
import type { PhotosRepository } from './photos.repository';

const timesOf = (json: string): Record<string, number> => {
  const parsed: unknown = JSON.parse(json);
  return parsed && typeof parsed === 'object' ? (parsed as Record<string, number>) : {};
};

/** Photos on the products table: `image_key`, and the change's time among `field_times`. */
export function createD1PhotosRepository(db: Database): PhotosRepository {
  return {
    async photoState(productId) {
      const row = await db
        .select({ imageKey: products.imageKey, fieldTimes: products.fieldTimes, rev: products.rev })
        .from(products)
        .where(eq(products.id, productId))
        .get();
      if (!row) return undefined;
      return {
        imageKey: row.imageKey,
        changedAt: timesOf(row.fieldTimes)[PHOTO_FIELD] ?? 0,
        rev: row.rev,
      };
    },

    async setPhoto(productId, change, now) {
      // The edit times are merged in SQL so this write never loses another field's time.
      try {
        await db.batch([
          db
            .update(products)
            .set({
              imageKey: change.imageKey,
              fieldTimes: sql`json_set(${products.fieldTimes}, ${`$.${PHOTO_FIELD}`}, ${change.changedAt})`,
              updatedAt: now,
              rev: sql`${products.rev} + 1`,
            })
            .where(and(eq(products.id, productId), eq(products.rev, change.rev))),
          abortUnlessChanged(db),
          logChange(db, ChangedEntity.Product, productId, now),
        ]);
        return true;
      } catch (error) {
        if (isGuardFailure(error)) return false;
        throw error;
      }
    },
  };
}
