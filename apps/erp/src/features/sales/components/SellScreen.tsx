import { useMemo, useState } from 'react';
import { ReceiptText } from 'lucide-react';
import { Link } from 'react-router';
import { cents, units, type Qty } from '@qb/domain';
import { buttonClass, cn, plural } from '@qb/ui/components';
import { Dialog } from '../../../components/Dialog';
import { PageHeader } from '../../../components/PageHeader';
import type { ProductRow } from '../../../db/db.types';
import { formatPrice } from '../../../lib/money';
import { registerSale } from '../actions/register-sale';
import { addToTicket, setTicketQty } from '../actions/ticket';
import { useTicket, type TicketItem } from '../hooks/use-ticket';
import { useTodaySales } from '../hooks/use-today-sales';
import { Notice } from '../../../components/Notice';
import { notify } from '../sales-store';
import { isLoose, stockNote } from '../selling';
import { ChargeDialog } from './ChargeDialog';
import { ProductPicker } from './ProductPicker';
import { QuantityDialog } from './QuantityDialog';
import { TicketBar } from './TicketBar';
import { TicketPanel } from './TicketPanel';

export interface SellScreenProps {
  /** Who is selling: the sale records them. */
  userId: string;
}

/** Which loose product is being weighed, and whether for a new line or to correct one. */
type Weighing =
  { product: ProductRow; mode: 'add' } | { product: ProductRow; mode: 'set'; current: number };

/**
 * «Vender»: products and the sale side by side from 768 px (the store's catalog and «Tu cesta»),
 * or the products with the sale in a bar and a sheet on phones. The search row leads (sticky),
 * with today's sales beside it; the page heading is for screen readers only, so the products
 * start high on a landscape tablet. Removals and emptying can be undone from a notice.
 * Everything works offline.
 */
export function SellScreen({ userId }: SellScreenProps) {
  const ticket = useTicket();
  const today = useTodaySales();
  const [weighing, setWeighing] = useState<Weighing>();
  const [sheet, setSheet] = useState(false);
  const [charging, setCharging] = useState(false);

  const inTicket = useMemo(
    () => new Map(ticket?.items.map((item) => [item.product.id, item.qty]) ?? []),
    [ticket],
  );

  // Selling what the records say is gone is allowed (the shelf may know better), but said.
  const warnIfOut = (product: ProductRow) => {
    if (stockNote(product) === 'out') notify(`${product.name}: sin existencias registradas`);
  };
  const pick = (product: ProductRow) => {
    if (isLoose(product)) return setWeighing({ product, mode: 'add' });
    void addToTicket(product, units(1));
    warnIfOut(product);
  };
  const weigh = (item: TicketItem) =>
    setWeighing({ product: item.product, mode: 'set', current: item.qty });
  const weighed = (amount: Qty) => {
    if (!weighing) return;
    if (weighing.mode === 'add') {
      void addToTicket(weighing.product, amount);
      warnIfOut(weighing.product);
    } else void setTicketQty(weighing.product.id, amount);
    setWeighing(undefined);
  };
  const charge = () => {
    setSheet(false);
    setCharging(true);
  };

  const summary = `${plural(today?.count ?? 0, 'venta', 'ventas')} · ${formatPrice(today?.total ?? cents(0))}`;

  return (
    // --sell-top: where the sale panel starts below the app's header (160 px from 768 px, as
    // measured) and a margin under it, so the whole panel fits the screen when it opens.
    <div className="[--sell-top:11.5rem]">
      {/* The search leads: the heading stays for screen readers and the tab's title. */}
      <div className="sr-only">
        <PageHeader title="Vender">Busca o toca un producto para añadirlo a la venta.</PageHeader>
      </div>

      <div className="md:grid md:grid-cols-[minmax(0,1fr)_20rem] md:items-start md:gap-6 xl:grid-cols-[minmax(0,1fr)_23rem]">
        <ProductPicker
          inTicket={inTicket}
          onPick={pick}
          searchAside={
            <Link
              to="/vender/hoy"
              aria-label={`Ventas de hoy: ${summary}`}
              className={cn(buttonClass('outline'), 'h-12 shrink-0 gap-2 px-3.5 tabular-nums')}
            >
              <ReceiptText aria-hidden="true" className="size-5" />
              Hoy
              <span className="hidden @3xl:inline">: {summary}</span>
            </Link>
          }
        />
        <aside className="max-md:hidden md:sticky md:top-3">
          <TicketPanel ticket={ticket} onWeigh={weigh} onCharge={charge} />
        </aside>
      </div>
      {/* Room under the last tiles for the phone's sale bar. */}
      <div aria-hidden="true" className="h-20 md:hidden" />

      <TicketBar ticket={ticket} onOpen={() => setSheet(true)} />
      <Dialog open={sheet} onClose={() => setSheet(false)} title="Venta" variant="sheet">
        <TicketPanel ticket={ticket} onWeigh={weigh} onCharge={charge} variant="sheet" />
      </Dialog>
      <QuantityDialog
        product={weighing?.product}
        mode={weighing?.mode ?? 'add'}
        current={weighing?.mode === 'set' ? weighing.current : undefined}
        onConfirm={weighed}
        onClose={() => setWeighing(undefined)}
      />
      <ChargeDialog
        open={charging}
        total={ticket?.total ?? cents(0)}
        onConfirm={async () => (await registerSale(userId)).total}
        onClose={() => setCharging(false)}
      />
      {/* On phones the sale bar sits above the tab bar: the notice clears it. */}
      <Notice className="max-md:bottom-[calc(4.5rem+5rem+env(safe-area-inset-bottom))]" />
    </div>
  );
}
