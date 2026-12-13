import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router';
import { Button, cn, panelClass, TextField } from '@qb/ui/components';
import { Breadcrumbs } from '../components/layout/Breadcrumbs';
import {
  EmptyBasket,
  LineSummary,
  OrderTotals,
  clearOrder,
  placeOrder,
  useOrderLines,
  useOrderSummary,
} from '../features/order';
import { isCubanMobile, normalizePhone } from '../lib/phone';
import { pageTitle } from '../lib/page-title';
import { useOnline } from '../features/pwa';
import type { Route } from './+types/reserve';

export const meta: Route.MetaFunction = () => [{ title: pageTitle('Reservar pedido') }];

type Errors = Partial<Record<'name' | 'phone', string>>;

const NEXT_STEPS = [
  'Recibes un número de pedido en esta pantalla.',
  'Preparamos tu pedido en la tienda.',
  'Pasas, dices tu número y pagas al recoger.',
];

export default function Reserve() {
  // Reserving checks the shop's stock as it happens: it waits for a connection, nothing is queued.
  const online = useOnline();
  const lines = useOrderLines();
  const { total } = useOrderSummary();
  const navigate = useNavigate();
  const [errors, setErrors] = useState<Errors>({});
  // Set once the order is placed: the cart empties only after the page has moved on, and until
  // then this page keeps showing the form rather than its empty state.
  const [placed, setPlaced] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const name = String(data.get('name') ?? '').trim();
    const phone = normalizePhone(String(data.get('phone') ?? ''));
    const note = String(data.get('note') ?? '').trim();
    const next: Errors = {};
    if (name.length < 2) next.name = 'Escribe tu nombre (al menos 2 letras).';
    if (!isCubanMobile(phone))
      next.phone = 'Escribe un móvil cubano de 8 cifras, por ejemplo 5123 4567.';
    setErrors(next);
    const firstInvalid = (['name', 'phone'] as const).find((field) => next[field]);
    if (firstInvalid) {
      // By field name, not `aria-invalid`: the error attributes arrive with the next render.
      const input = form.elements.namedItem(firstInvalid);
      if (input instanceof HTMLInputElement) requestAnimationFrame(() => input.focus());
      return;
    }
    setPlaced(true);
    const reservation = placeOrder({ name, phone, note });
    await navigate(`/pedido/${reservation.number}?nuevo=1`);
    clearOrder();
  }

  if (lines.length === 0 && !placed) {
    return <EmptyBasket className="mx-auto max-w-lg" />;
  }

  return (
    <div className="mx-auto max-w-[61.5rem] space-y-6">
      <Breadcrumbs
        items={[
          { label: 'Inicio', to: '/' },
          { label: 'Mi cesta', to: '/carrito' },
          { label: 'Reservar' },
        ]}
      />
      <h1 className="text-heading font-bold">Reservar pedido</h1>
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,36rem)_minmax(0,24rem)]">
        <form
          noValidate
          onSubmit={onSubmit}
          className={cn(panelClass('lg'), 'space-y-5 lg:row-span-2')}
        >
          <p className="text-ink-muted">
            Solo necesitamos saber quién recoge. No hace falta cuenta y pagas en la tienda.
          </p>
          <TextField label="Nombre" name="name" autoComplete="name" error={errors.name} />
          <TextField
            label="Teléfono móvil"
            name="phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            hint="Por ejemplo 5123 4567. Te escribimos por WhatsApp si hay algún cambio."
            error={errors.phone}
          />
          <TextField label="Nota (opcional)" name="note" hint="Por ejemplo, a qué hora pasas." />
          {!online && (
            <p role="status" className="rounded-control bg-warning-soft px-4 py-3 text-small">
              <strong className="font-semibold">Sin conexión.</strong> Para reservar hace falta
              conexión. Tu cesta se queda guardada en este móvil.
            </p>
          )}
          <Button type="submit" size="lg" disabled={placed || !online} className="w-full sm:w-auto">
            Confirmar reserva
          </Button>
        </form>
        <section aria-labelledby="reserve-summary" className={panelClass()}>
          <h2 id="reserve-summary" className="text-title font-bold">
            Tu cesta
          </h2>
          <ul className="mt-3">
            {lines.map((line) => (
              <LineSummary key={line.slug} line={line} />
            ))}
          </ul>
          <OrderTotals total={total} className="mt-3" />
        </section>
        <section aria-labelledby="next-steps" className={cn(panelClass(), 'lg:col-start-2')}>
          <h2 id="next-steps" className="text-title font-bold">
            Qué pasa después
          </h2>
          <ol className="mt-3 space-y-3 text-small">
            {NEXT_STEPS.map((step, index) => (
              <li key={step} className="flex gap-3">
                <span className="grid size-7 shrink-0 place-items-center rounded-full bg-accent-soft font-bold text-accent-text tabular-nums">
                  {index + 1}
                </span>
                <span className="pt-1">{step}</span>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </div>
  );
}
