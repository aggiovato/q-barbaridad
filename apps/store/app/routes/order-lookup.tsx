import { useState, type FormEvent } from 'react';
import { ChevronRight } from 'lucide-react';
import { Link, useNavigate } from 'react-router';
import { formatMoney } from '@qb/domain';
import { Button, panelClass } from '@qb/ui/components';
import { Field, useReservations } from '../features/order';
import { pageTitle } from '../lib/page-title';
import { plural } from '../lib/plural';
import type { Route } from './+types/order-lookup';

export const meta: Route.MetaFunction = () => [{ title: pageTitle('Consultar mi pedido') }];

const dateFormat = new Intl.DateTimeFormat('es', { dateStyle: 'medium' });

export default function OrderLookup() {
  const navigate = useNavigate();
  const [error, setError] = useState<string>();
  // Reservations live on this device until the API exists; none on the server.
  const mine = useReservations() ?? [];

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const number = String(new FormData(event.currentTarget).get('numero') ?? '').replace(/\D/g, '');
    if (number.length !== 4) {
      setError('El número de pedido tiene 4 cifras.');
      return;
    }
    navigate(`/pedido/${number}`);
  }

  return (
    <div className="mx-auto max-w-lg space-y-6">
      <div className={panelClass('lg')}>
        <h1 className="text-heading font-bold">Consultar mi pedido</h1>
        <p className="mt-2 text-ink-muted">Escribe el número que recibiste al reservar.</p>
        <form
          noValidate
          onSubmit={onSubmit}
          className="mt-6 grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-start"
        >
          <Field
            label="Número de pedido"
            name="numero"
            inputMode="numeric"
            autoComplete="off"
            maxLength={4}
            error={error}
          />
          {/* Lines up with the input under the field's label. */}
          <Button type="submit" size="lg" className="sm:mt-[1.875rem]">
            Consultar
          </Button>
        </form>
        <p className="mt-3 text-small text-ink-muted">
          Por ahora encuentra los pedidos hechos en este dispositivo.
        </p>
      </div>
      {mine.length > 0 && (
        <section aria-labelledby="mine" className={panelClass()}>
          <h2 id="mine" className="text-title font-bold">
            Mis pedidos en este dispositivo
          </h2>
          <ul className="mt-3">
            {mine.map((reservation) => (
              <li key={reservation.number} className="border-b border-line last:border-0">
                <Link
                  to={`/pedido/${reservation.number}`}
                  className="flex items-center gap-4 rounded-control py-3 hover:bg-canvas"
                >
                  <span className="rounded-control bg-promo px-2.5 py-1 font-bold text-on-promo tabular-nums">
                    {reservation.number}
                  </span>
                  <span className="min-w-0 flex-1 text-small text-ink-muted">
                    {dateFormat.format(new Date(reservation.createdAt))} ·{' '}
                    {plural(reservation.lines.length, 'producto', 'productos')}
                  </span>
                  <span className="font-semibold tabular-nums">
                    {formatMoney(reservation.total, { compact: true })}
                  </span>
                  <ChevronRight className="size-4 text-ink-faint" aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
