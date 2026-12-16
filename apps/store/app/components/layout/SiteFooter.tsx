import { Link } from 'react-router';
import { Logo, WaveEdge } from '@qb/ui/components';
import { LEAD_LINK, useShopNav } from '../../features/catalog';
import { InstallApp } from '../../features/pwa';
import { PENDING, SHOP, WHATSAPP } from '../../lib/shop';

/** Footer: brand, store links and shop facts. Facts the owner has not supplied stay pending. */
export function SiteFooter() {
  const { lead } = useShopNav();
  // The bottom padding leaves room for the phone order bar only while it is on screen.
  return (
    <footer className="relative mt-24 bg-chrome text-on-chrome [body:has([data-order-bar])_&]:pb-24 xl:[body:has([data-order-bar])_&]:pb-0">
      {/* The same slow wavy edge as the ERP's band, rising from the footer into the page. */}
      <WaveEdge from="bottom" className="bottom-full [--wave-color:var(--color-chrome)]" />
      <div className="grid gap-8 px-4 py-12 sm:px-6 xl:px-8 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <Logo tone="inverse" className="h-12" />
          <p className="mt-3 max-w-xs text-small">
            De todo, cerca de ti. Reserva desde el móvil y recoge en la tienda con tu número.
          </p>
          <InstallApp className="mt-4" />
        </div>
        <nav aria-label="Tienda">
          <h2 className="text-caption font-bold tracking-[0.12em] text-on-chrome-strong uppercase">
            Tienda
          </h2>
          <ul className="mt-2 text-small">
            <li>
              <Link to="/catalogo" className="inline-flex min-h-10 items-center hover:underline">
                Catálogo
              </Link>
            </li>
            {lead !== 'none' && (
              <li>
                <Link
                  to={LEAD_LINK[lead].to}
                  className="inline-flex min-h-10 items-center hover:underline"
                >
                  {LEAD_LINK[lead].label}
                </Link>
              </li>
            )}
            <li>
              <Link to="/pedido" className="inline-flex min-h-10 items-center hover:underline">
                Consultar mi pedido
              </Link>
            </li>
          </ul>
        </nav>
        <div>
          <h2 className="text-caption font-bold tracking-[0.12em] text-on-chrome-strong uppercase">
            Ayuda
          </h2>
          <ul className="mt-2 text-small">
            <li>
              <Link
                to="/#como-funciona"
                className="inline-flex min-h-10 items-center hover:underline"
              >
                Cómo funciona
              </Link>
            </li>
            <li className="flex min-h-10 items-center">{WHATSAPP}</li>
          </ul>
        </div>
        <div>
          <h2 className="text-caption font-bold tracking-[0.12em] text-on-chrome-strong uppercase">
            La tienda
          </h2>
          <p className="mt-2 flex min-h-10 items-center text-small">
            Dirección {SHOP.address ?? PENDING}
          </p>
          <p className="flex min-h-10 items-center text-small">Horario {SHOP.hours ?? PENDING}</p>
        </div>
      </div>
      <p className="border-t border-[color-mix(in_oklab,currentColor_20%,transparent)] px-4 py-5 text-caption sm:px-6 xl:px-8">
        Precios, ofertas e imágenes de ejemplo mientras preparamos el catálogo real.
      </p>
    </footer>
  );
}
