/**
 * The catalog feature's public API: the only path other features, shared components and routes
 * import it by. The catalog depends on no other feature; what a card does with a product (add it
 * to the order) comes in through `ProductAction`.
 */
export {
  CATEGORIES,
  LOW_STOCK,
  PRODUCTS,
  countByCategory,
  findProducts,
  getCategory,
  getProduct,
  isOffer,
  offerPercent,
  offers,
  popular,
  related,
  rescueFor,
  type Rescue,
  type Category,
  type Product,
  type ProductQuery,
  type SortKey,
} from './data/catalog';
export { CategoryMenu } from './components/CategoryMenu';
export { CategoryTiles } from './components/CategoryTiles';
export { NoResults } from './components/NoResults';
export { Price } from './components/Price';
export { ProductCard, type ProductAction } from './components/ProductCard';
export { ProductGrid } from './components/ProductGrid';
export { Shelf } from './components/Shelf';
