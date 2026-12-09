import { plural } from '@qb/ui/components';

/** «1 artículo», «3 artículos»: units in a basket or an order. */
export const countItems = (count: number) => plural(count, 'artículo', 'artículos');

/** «1 producto», «3 productos»: distinct products in a list. */
export const countProducts = (count: number) => plural(count, 'producto', 'productos');
