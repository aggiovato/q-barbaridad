import { useId } from 'react';
import { ClipboardCheck, ShoppingBasket, Store } from 'lucide-react';
import { panelClass, cn } from '@qb/ui/components';

const STEPS = [
  {
    Icon: ShoppingBasket,
    title: 'Elige',
    text: 'Añade a la cesta lo que necesitas desde el catálogo.',
  },
  {
    Icon: ClipboardCheck,
    title: 'Reserva',
    text: 'Deja tu nombre y teléfono y recibe tu número de pedido.',
  },
  { Icon: Store, title: 'Recoge', text: 'Pasa por la tienda, di tu número y llévatelo.' },
];

/** The reserve-and-collect promise in three steps. */
export function HowItWorks() {
  const id = useId();
  return (
    <section
      id="como-funciona"
      aria-labelledby={id}
      className={cn(panelClass('lg'), 'scroll-mt-24')}
    >
      <h2 id={id} className="text-title font-bold">
        Cómo funciona
      </h2>
      <ol className="mt-5 grid gap-5 sm:grid-cols-3">
        {STEPS.map(({ Icon, title, text }, index) => (
          <li key={title} className="flex gap-4">
            <span className="grid size-12 shrink-0 place-items-center rounded-full bg-promo-soft text-promo-text">
              <Icon className="size-6" aria-hidden="true" />
            </span>
            <div>
              <h3 className="font-bold">
                <span className="text-promo-text tabular-nums">{index + 1}.</span> {title}
              </h3>
              <p className="mt-1 text-small text-ink-muted">{text}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
