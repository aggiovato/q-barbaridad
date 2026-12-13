/**
 * The catalog feature's public API: the only path other features, shared components and routes
 * import it by. The catalog depends on no other feature; what a card does with a product (add it
 * to the order) comes in through `ProductAction`.
 */
export {
  LOW_STOCK,
  PLENTY,
  countByCategory,
  findProducts,
  getCategory,
  isOffer,
  offerPercent,
  offers,
  popular,
  related,
  rescueFor,
  toCatalog,
  toProduct,
  type Rescue,
  type Catalog,
  type Category,
  type Product,
  type ProductQuery,
  type SortKey,
} from './data/catalog';
export {
  EMPTY_NAV,
  LEAD_LINK,
  shopLead,
  shopNav,
  useShopNav,
  type ShopLead,
  type ShopNav,
} from './data/shop-nav';
export { CategoryMenu } from './components/CategoryMenu';
export { CategoryTiles } from './components/CategoryTiles';
export { NoResults } from './components/NoResults';
export { Price } from './components/Price';
export { ProductCard, type ProductAction } from './components/ProductCard';
export { ProductPicture } from './components/ProductPicture';
export { ProductGrid } from './components/ProductGrid';
export { Shelf } from './components/Shelf';
