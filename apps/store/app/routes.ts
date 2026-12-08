import { type RouteConfig, index, route } from '@react-router/dev/routes';

export default [
  index('routes/home.tsx'),
  route('catalogo/:categoria?', 'routes/catalog.tsx'),
  route('producto/:slug', 'routes/product.tsx'),
  route('carrito', 'routes/cart.tsx'),
  route('reservar', 'routes/reserve.tsx'),
  route('pedido', 'routes/order-lookup.tsx'),
  route('pedido/:numero', 'routes/order.tsx'),
  route('*', 'routes/not-found.tsx'),
] satisfies RouteConfig;
