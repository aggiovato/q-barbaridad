import * as schema from '@qb/db';
import { drizzle } from 'drizzle-orm/d1';

export const database = (d1: D1Database) => drizzle(d1, { schema });

export type Database = ReturnType<typeof database>;
