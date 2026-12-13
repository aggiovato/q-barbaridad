import { useId, type CSSProperties, type PointerEvent } from 'react';
import { Link } from 'react-router';
import { buttonClass, cn } from '@qb/ui/components';
import type { ShopLead } from '../../features/catalog';

/** Products that drop into the basket as the banner arrives (none of them is drawn in it). */
const DROPS = [
  { art: 'tomato', left: '30%', delay: 620, turn: -16 },
  { art: 'sugar', left: '48%', delay: 920, turn: 10 },
  { art: 'soap', left: '64%', delay: 1220, turn: -8 },
] as const;

/** The pointer's position over the banner, -1…1 on each axis, for the stage's parallax. */
function follow(event: PointerEvent<HTMLElement>) {
  if (event.pointerType !== 'mouse') return;
  const box = event.currentTarget.getBoundingClientRect();
  event.currentTarget.style.setProperty(
    '--px',
    String(((event.clientX - box.left) / box.width) * 2 - 1),
  );
  event.currentTarget.style.setProperty(
    '--py',
    String(((event.clientY - box.top) / box.height) * 2 - 1),
  );
}

function rest(event: PointerEvent<HTMLElement>) {
  event.currentTarget.style.setProperty('--px', '0');
  event.currentTarget.style.setProperty('--py', '0');
}

/** The banner's first button by where the shop's highlight leads (`shopLead`). */
const LEAD = {
  offers: { to: '/catalogo?ofertas=1', label: 'Ver ofertas' },
  'best-sellers': { to: '/catalogo?orden=vendidos', label: 'Más vendidos' },
} as const;

/**
 * The home banner: deep teal block, the logo's teal disc and Caja Clara's striped circles, with
 * the shop's basket of goods. The basket lands on the disc and catches three products dropping
 * in; the circles drift, and with a mouse the stage leans towards the pointer in depth. All of
 * it is decoration (`aria-hidden`); with reduced motion the basket simply fades in. Its first
 * button never leads to an empty list: offers, else the best sellers, else only «Catálogo».
 */
export function PromoBanner({ lead }: { lead: ShopLead }) {
  const id = useId();
  return (
    <section
      aria-labelledby={id}
      onPointerMove={follow}
      onPointerLeave={rest}
      className="relative isolate grid items-center gap-8 overflow-hidden rounded-panel bg-chrome px-5 py-6 sm:grid-cols-[minmax(0,1fr)_15rem] sm:px-10 sm:py-8 lg:grid-cols-[minmax(0,1fr)_17rem]"
    >
      <div
        aria-hidden="true"
        className="absolute -right-24 -bottom-40 -z-10 size-[22rem] rounded-full bg-accent transition-[translate] duration-500 ease-out sm:-right-16 sm:-bottom-28 sm:size-[26rem] motion-safe:translate-x-[calc(var(--px,0)*-8px)] motion-safe:translate-y-[calc(var(--py,0)*-6px)]"
      />
      <div
        aria-hidden="true"
        className="absolute -z-10 hidden sm:right-52 sm:-bottom-10 sm:block lg:right-60"
      >
        <div className="animate-drift stripes size-40 text-[color-mix(in_oklab,var(--color-on-chrome)_22%,transparent)] [animation-delay:-9s]" />
      </div>
      <div aria-hidden="true" className="absolute -top-24 -right-20 -z-10 sm:-top-28 sm:right-24">
        <div className="animate-drift size-64 rounded-full border-2 border-[color-mix(in_oklab,var(--color-on-chrome)_14%,transparent)] [animation-delay:-22s]" />
      </div>
      <div className="relative">
        <h1
          id={id}
          className="max-w-[12ch] text-display font-bold tracking-[-0.025em] text-on-chrome-strong max-sm:pr-24 sm:max-w-none"
        >
          De todo, <span className="text-promo-on-chrome">cerca de ti.</span>
        </h1>
        <p className="mt-3 max-w-[32ch] text-on-chrome sm:text-lead">
          Reserva desde el móvil y recoge en la tienda con tu número de pedido.
        </p>
        <div
          className={cn(
            'mt-5 grid gap-3 sm:mt-6 sm:flex sm:flex-wrap',
            lead !== 'none' && 'grid-cols-2',
          )}
        >
          {lead !== 'none' && (
            <Link to={LEAD[lead].to} className={cn(buttonClass('promo'), 'sm:h-12 sm:px-6')}>
              {LEAD[lead].label}
            </Link>
          )}
          <Link to="/catalogo" className={cn(buttonClass('chrome'), 'sm:h-12 sm:px-6')}>
            Catálogo
          </Link>
        </div>
      </div>
      <div
        aria-hidden="true"
        className="absolute top-3 right-2 w-28 transition-[translate,rotate] duration-500 ease-out sm:relative sm:top-auto sm:right-auto sm:w-full motion-safe:translate-x-[calc(var(--px,0)*12px)] motion-safe:translate-y-[calc(var(--py,0)*8px)] motion-safe:rotate-[calc(var(--px,0)*2deg)]"
      >
        <div className="animate-basket-land">
          <img
            src="/art/hero-basket-320.webp"
            srcSet="/art/hero-basket-320.webp 320w, /art/hero-basket-640.webp 640w"
            sizes="(min-width: 1024px) 272px, (min-width: 640px) 240px, 112px"
            width={640}
            height={649}
            alt=""
            fetchPriority="high"
            draggable={false}
            className="animate-basket-catch block h-auto w-full select-none"
          />
        </div>
        {DROPS.map((drop) => (
          <img
            key={drop.art}
            src={`/art/${drop.art}-256.webp`}
            width={256}
            height={256}
            alt=""
            draggable={false}
            className="animate-drop-in pointer-events-none absolute top-[30%] w-[22%] select-none"
            style={
              {
                left: drop.left,
                '--drop-delay': `${drop.delay}ms`,
                '--drop-turn': `${drop.turn}deg`,
              } as CSSProperties
            }
          />
        ))}
      </div>
    </section>
  );
}
