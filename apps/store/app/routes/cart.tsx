import { Link } from 'react-router';
import { buttonClass, cn, panelClass } from '@qb/ui/components';
import { EmptyState } from '../components/EmptyState';
import { Breadcrumbs } from '../components/layout/Breadcrumbs';
import { OrderLineRow, OrderTotals, useOrderLines, useOrderSummary } from '../features/order';
import { pageTitle } from '../lib/page-title';
import type { Route } from './+types/cart';

export const meta: Route.MetaFunction = () => [{ title: pageTitle('Mi cesta') }];

export default function Cart() {
  const lines = useOrderLines();
  const { items, total } = useOrderSummary();
  return (
    <div className="space-y-6">
      <Breadcrumbs items={[{ label: 'Inicio', to: '/' }, { label: 'Mi cesta' }]} />
      <h1 className="text-heading font-bold">Mi cesta</h1>
      {lines.length === 0 ? (
        <EmptyState
          level="h2"
          title="Tu cesta está vacía"
          action={{ to: '/catalogo', label: 'Ir al catálogo' }}
          art={
            <img
              src="/art/empty-basket-384.webp"
              width={384}
              height={384}
              alt=""
              decoding="async"
              className="mx-auto size-32"
            />
          }
        >
          Añade productos desde el catálogo y resérvalos aquí.
        </EmptyState>
      ) : (
        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
          <section
            aria-label="Productos de la cesta"
            className={cn(panelClass('none'), 'px-5 sm:px-6')}
          >
            <ul>
              {lines.map((line) => (
                <OrderLineRow key={line.slug} line={line} />
              ))}
            </ul>
          </section>
          <section aria-labelledby="summary" className={cn(panelClass(), 'lg:sticky lg:top-6')}>
            <h2 id="summary" className="text-title font-bold">
              Resumen
            </h2>
            <OrderTotals total={total} items={items} pickup className="mt-4" />
            <Link to="/reservar" className={cn(buttonClass('primary', 'lg'), 'mt-5 w-full')}>
              Reservar pedido
            </Link>
            <Link to="/catalogo" className={cn(buttonClass('ghost'), 'mt-2 w-full')}>
              Seguir comprando
            </Link>
            <p className="mt-4 text-small text-ink-muted">
              Pagas al recoger. Al reservar recibes un número para presentar en la tienda.
            </p>
          </section>
        </div>
      )}
    </div>
  );
}
