import { useState, type FormEvent } from 'react';
import { ChevronRight } from 'lucide-react';
import { Link, useNavigate } from 'react-router';
import { normalizeOrderCode } from '@qb/domain';
import { Button, panelClass, TextField } from '@qb/ui/components';
import { useReservations } from '../features/order';
import { pageTitle } from '../lib/page-title';
import { countProducts } from '../lib/plural';
import type { Route } from './+types/order-lookup';
import { formatPrice } from '../lib/money';

export const meta: Route.MetaFunction = () => [{ title: pageTitle('Consultar mi pedido') }];

const dateFormat = new Intl.DateTimeFormat('es', { dateStyle: 'medium' });

export default function OrderLookup() {
  const navigate = useNavigate();
  const [error, setError] = useState<string>();
  // Reservations live on this device until the API exists; none on the server.
  const mine = useReservations() ?? [];

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const number = normalizeOrderCode(
      String(new FormData(event.currentTarget).get('numero') ?? ''),
    );
    if (!number) {
      setError('Escribe el número como aparece al reservar, por ejemplo QB_0001AA.');
      return;
    }
    navigate(`/pedido/${number}`);
  }

  return (
    <div className="mx-auto max-w-lg space-y-6">
      <div className={panelClass('lg')}>
        <h1 className="text-heading font-bold">Consultar mi pedido</h1>
        <p className="mt-2 text-ink-muted">
          Escribe el número que recibiste al reservar, como QB_0001AA.
        </p>
        <form
          noValidate
          onSubmit={onSubmit}
          className="mt-6 grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-start"
        >
          <TextField
            label="Número de pedido"
            name="numero"
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            maxLength={16}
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
                  {/* The code over its date: the longer QB_0001AA codes leave no room beside them on phones. */}
                  <span className="min-w-0 flex-1">
                    <span className="inline-block rounded-control bg-promo px-2.5 py-1 font-bold text-on-promo tabular-nums">
                      {reservation.number}
                    </span>
                    <span className="mt-1 block text-small text-ink-muted">
                      {dateFormat.format(new Date(reservation.createdAt))} ·{' '}
                      {countProducts(reservation.lines.length)}
                    </span>
                  </span>
                  <span className="font-semibold tabular-nums">
                    {formatPrice(reservation.total)}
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
