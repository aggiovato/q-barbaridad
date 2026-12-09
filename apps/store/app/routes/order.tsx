import { CheckCircle2, Clock, Info, MapPin, MessageCircle } from 'lucide-react';
import { Link, useSearchParams } from 'react-router';
import { Badge, buttonClass, cn, EmptyState, panelClass } from '@qb/ui/components';
import {
  LineSummary,
  ORDERS_ARE_DEMO,
  OrderTotals,
  ShareNumber,
  useReservations,
} from '../features/order';
import { formatPhone } from '../lib/phone';
import { pageTitle } from '../lib/page-title';
import { PENDING, SHOP } from '../lib/shop';
import type { Route } from './+types/order';

export const meta: Route.MetaFunction = ({ params }) => [
  { title: pageTitle(`Pedido ${params.numero}`) },
];

/** Reservations live on this device until the API exists, so the page reads them in the browser. */
export default function Order({ params }: Route.ComponentProps) {
  const [search] = useSearchParams();
  const isNew = search.get('nuevo') === '1';
  const reservations = useReservations();

  if (reservations === null) {
    return <p className="py-20 text-center text-ink-muted">Buscando tu pedido…</p>;
  }

  const reservation = reservations.find((each) => each.number === params.numero);
  if (!reservation) {
    return (
      <EmptyState
        title={`No encontramos el pedido ${params.numero}`}
        action={
          <Link to="/pedido" className={buttonClass('primary', 'lg')}>
            Probar otro número
          </Link>
        }
        className="mx-auto max-w-lg"
      >
        Revisa el número. Por ahora solo puedes consultar pedidos hechos desde este dispositivo.
      </EmptyState>
    );
  }

  const date = new Intl.DateTimeFormat('es', { dateStyle: 'long', timeStyle: 'short' }).format(
    new Date(reservation.createdAt),
  );

  return (
    <div className="mx-auto grid max-w-5xl items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <section className="@container rounded-panel bg-chrome p-8 text-center text-on-chrome sm:p-10">
        {ORDERS_ARE_DEMO && (
          // Said first and plainly: nobody should walk to the shop on the strength of a demo.
          <p className="mb-6 flex gap-2.5 rounded-card bg-surface p-4 text-left text-small text-ink">
            <Info className="mt-0.5 size-4 shrink-0 text-accent-text" aria-hidden="true" />
            <span>
              <strong className="text-ink-strong">Reserva de prueba.</strong> La tienda aún no
              recibe pedidos en línea: este número todavía no aparta nada.
            </span>
          </p>
        )}
        {isNew && (
          <p className="flex items-center justify-center gap-2 font-semibold text-on-chrome-strong">
            <CheckCircle2 className="size-5" aria-hidden="true" />
            {ORDERS_ARE_DEMO ? 'Reserva de prueba hecha' : '¡Pedido reservado!'}
          </p>
        )}
        <h1 className="mt-4 text-lead text-on-chrome">Tu número de pedido</h1>
        <p className="animate-stamp mx-auto mt-3 w-fit rounded-panel bg-promo px-5 py-3 text-[clamp(2rem,13cqi,4.5rem)] leading-none font-bold tracking-[-0.02em] text-on-promo tabular-nums sm:px-8">
          {reservation.number}
        </p>
        <p className="mx-auto mt-6 max-w-[30ch]">
          {ORDERS_ARE_DEMO
            ? 'Cuando abramos los pedidos en línea, dirás este número en la tienda y pagarás al recoger.'
            : 'Di este número en la tienda. Te lo tenemos listo y pagas al recoger.'}
        </p>
        <ShareNumber number={reservation.number} />
        <p className="mt-6 text-small">
          A nombre de <strong className="text-on-chrome-strong">{reservation.customer.name}</strong>{' '}
          · {date}
        </p>
      </section>
      <section aria-labelledby="order-lines" className={panelClass('lg')}>
        <div className="flex items-center justify-between gap-3">
          <h2 id="order-lines" className="text-title font-bold">
            Detalle
          </h2>
          <Badge tone="accent">
            <CheckCircle2 className="size-3.5" aria-hidden="true" />
            {ORDERS_ARE_DEMO ? 'De prueba' : 'Reservado'}
          </Badge>
        </div>
        <ul className="mt-3">
          {reservation.lines.map((line) => (
            <LineSummary key={line.slug} line={line} />
          ))}
        </ul>
        <OrderTotals total={reservation.total} label="Total a pagar" className="mt-3" />
        <section aria-labelledby="pickup" className="mt-6 rounded-card bg-accent-soft p-4">
          <h3 id="pickup" className="font-bold text-ink-strong">
            Dónde y cuándo recoger
          </h3>
          <ul className="mt-2 space-y-2 text-small">
            <li className="flex gap-2.5">
              <MapPin className="mt-0.5 size-4 shrink-0 text-accent-text" aria-hidden="true" />
              <span>Dirección: {SHOP.address ?? PENDING}</span>
            </li>
            <li className="flex gap-2.5">
              <Clock className="mt-0.5 size-4 shrink-0 text-accent-text" aria-hidden="true" />
              <span>Horario: {SHOP.hours ?? PENDING}</span>
            </li>
            <li className="flex gap-2.5">
              <MessageCircle
                className="mt-0.5 size-4 shrink-0 text-accent-text"
                aria-hidden="true"
              />
              <span>
                {ORDERS_ARE_DEMO ? 'Cuando abramos, te avisaremos' : 'Te avisaremos'} por WhatsApp
                al{' '}
                <span className="whitespace-nowrap">{formatPhone(reservation.customer.phone)}</span>{' '}
                si algo cambia.
              </span>
            </li>
          </ul>
        </section>
        <Link to="/catalogo" className={cn(buttonClass('outline'), 'mt-6 w-full')}>
          Volver al catálogo
        </Link>
      </section>
    </div>
  );
}
