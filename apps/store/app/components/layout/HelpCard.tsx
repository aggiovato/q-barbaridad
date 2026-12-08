import { useId } from 'react';
import { MessageCircle, Search } from 'lucide-react';
import { Link } from 'react-router';
import { PENDING, SHOP } from '../../lib/shop';
import { panelClass, cn } from '@qb/ui/components';

/** Help under the category menu: order lookup and WhatsApp (number pending from the owner). */
export function HelpCard() {
  const id = useId();
  return (
    <section aria-labelledby={id} className={cn(panelClass('none'), 'p-5')}>
      <h2 id={id} className="font-bold">
        ¿Necesitas ayuda?
      </h2>
      <p className="mt-1 text-small text-ink-muted">
        Si no encuentras algo, pregúntanos y te decimos si lo tenemos.
      </p>
      <ul className="mt-3 space-y-1 text-small font-semibold">
        <li>
          <Link
            to="/pedido"
            className="flex h-10 items-center gap-2 text-accent-text hover:underline"
          >
            <Search className="size-4" aria-hidden="true" />
            Consultar mi pedido
          </Link>
        </li>
        <li className="flex h-10 items-center gap-2 text-ink-muted">
          <MessageCircle className="size-4" aria-hidden="true" />
          WhatsApp: {SHOP.whatsapp ?? `número ${PENDING}`}
        </li>
      </ul>
    </section>
  );
}
