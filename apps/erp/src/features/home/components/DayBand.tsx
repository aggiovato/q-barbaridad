import { Link } from 'react-router';
import { CloudCheck } from 'lucide-react';
import type { BasisPoints, Cents } from '@qb/domain';
import { buttonClass, plural, WaveEdge } from '@qb/ui/components';
import { formatPrice } from '../../../lib/money';

export interface DayBandProps {
  /** When the day was read: its date heads the column. */
  now: number;
  total: Cents;
  count: number;
  margin: BasisPoints | undefined;
  openOrders: number;
  /** Changes recorded here and not sent yet. */
  unsent: number;
}

const DATE = new Intl.DateTimeFormat('es', { weekday: 'long', day: 'numeric', month: 'long' });
const PERCENT = new Intl.NumberFormat('es', { style: 'percent', maximumFractionDigits: 0 });

/**
 * The day's column on the brand band: the date, what the day has made, how many sales (and the
 * margin, for the owner), and the two ways into the work. Caja Clara's circles drift inside it;
 * its wavy edge runs down its side from 1024 px and under it on phones and tablets.
 */
export function DayBand({ now, total, count, margin, openOrders, unsent }: DayBandProps) {
  const today = DATE.format(now);
  return (
    <section
      aria-labelledby="day-total"
      className="relative bg-band text-on-chrome max-lg:mb-16 max-lg:rounded-t-panel lg:sticky lg:top-6 lg:min-h-[calc(100dvh-14rem)] lg:rounded-l-panel"
    >
      <div
        aria-hidden="true"
        className="absolute inset-0 overflow-hidden max-lg:rounded-t-panel lg:rounded-l-panel"
      >
        <span className="animate-drift absolute -top-20 -right-20 size-64 rounded-full border-2 border-[color-mix(in_oklab,var(--color-on-chrome)_22%,transparent)]" />
        <span className="animate-drift stripes absolute -bottom-16 -left-14 size-44 text-[color-mix(in_oklab,var(--color-on-chrome)_18%,transparent)] [animation-delay:-14s] max-lg:hidden" />
      </div>
      <div className="relative flex h-full flex-col gap-1 px-6 pt-6 pb-4 sm:px-8 sm:pt-8 lg:min-h-[inherit] lg:pb-8">
        <p className="first-letter:uppercase">{today}</p>
        <h2 id="day-total" className="mt-3 text-lead font-semibold text-on-chrome-strong">
          Hoy llevas
        </h2>
        <p className="text-[clamp(2.5rem,6vw,4rem)] leading-none font-bold tracking-[-0.025em] whitespace-nowrap text-promo-on-chrome tabular-nums">
          {formatPrice(total)}
        </p>
        <p className="mt-2 text-lead">
          {count === 0 ? 'Aún ninguna venta' : plural(count, 'venta', 'ventas')}
          {margin !== undefined && <> · margen {PERCENT.format(margin / 10_000)}</>}
        </p>
        <div className="mt-6 flex flex-wrap gap-3 lg:mt-8">
          <Link to="/vender" className={buttonClass('inverse', 'lg')}>
            Vender
          </Link>
          <Link to="/pedidos" className={buttonClass('chrome', 'lg')}>
            Pedidos{openOrders > 0 && <span className="tabular-nums"> · {openOrders}</span>}
          </Link>
        </div>
        <p className="flex items-center gap-2 text-small max-lg:mt-5 lg:mt-auto lg:pt-10">
          <CloudCheck aria-hidden="true" className="size-4 shrink-0" />
          {unsent === 0
            ? 'Todo lo registrado está enviado.'
            : `${plural(unsent, 'cambio', 'cambios')} por enviar; se envían solos.`}
        </p>
      </div>
      <WaveEdge from="top" className="top-full lg:hidden" />
      <WaveEdge from="left" className="left-full max-lg:hidden" />
    </section>
  );
}
