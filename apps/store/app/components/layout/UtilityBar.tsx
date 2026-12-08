import { MapPin, MessageCircle, Search } from 'lucide-react';
import { Link } from 'react-router';
import { SHOP } from '../../lib/shop';

/** Thin top bar: how the shop works, help and order lookup. */
export function UtilityBar() {
  return (
    <div className="bg-chrome text-caption text-on-chrome">
      <div className="flex h-9 items-center gap-6 px-4 sm:px-6 xl:px-8">
        <p className="hidden items-center gap-1.5 sm:flex">
          <MapPin className="size-3.5" aria-hidden="true" />
          Reserva online y recoge en la tienda
        </p>
        {/* Offered only once the owner gives the number. */}
        {SHOP.whatsapp && (
          <p className="hidden items-center gap-1.5 md:flex">
            <MessageCircle className="size-3.5" aria-hidden="true" />
            Ayuda por WhatsApp
          </p>
        )}
        <Link
          to="/pedido"
          className="ml-auto flex h-full items-center gap-1.5 px-1 font-semibold hover:underline"
        >
          <Search className="size-3.5" aria-hidden="true" />
          Consultar mi pedido
        </Link>
      </div>
    </div>
  );
}
