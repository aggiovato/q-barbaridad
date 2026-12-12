import { useState } from 'react';
import { ReceiptText } from 'lucide-react';
import { Link } from 'react-router';
import { cents, units, type Qty } from '@qb/domain';
import { Dialog } from '../../../components/Dialog';
import { barActionClass } from '../../../components/ScreenBar';
import type { ProductRow } from '../../../db/db.types';
import { formatPrice } from '../../../lib/money';
import { registerSale } from '../actions/register-sale';
import { addToTicket, setTicketQty } from '../actions/ticket';
import { useTicket, type TicketItem } from '../hooks/use-ticket';
import { useTodaySales } from '../hooks/use-today-sales';
import { notify } from '../../../lib/notice';
import { stockNote } from '../../../lib/stock';
import { isLoose } from '../selling';
import { ChargeDialog } from './ChargeDialog';
import { ProductPicker } from './ProductPicker';
import { QuantityDialog } from './QuantityDialog';
import { TicketBar } from './TicketBar';
import { TicketActions, TicketPanel } from './TicketPanel';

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
  // Keys the charge dialog: each opening starts with nothing typed.
  const [chargeOpenings, setChargeOpenings] = useState(0);

  const inTicket = new Map(ticket?.items.map((item) => [item.product.id, item.qty]) ?? []);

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
    setChargeOpenings((count) => count + 1);
    setCharging(true);
  };

  const total = formatPrice(today?.total ?? cents(0));
  const summary = today?.summary ?? '';

  return (
    <>
      <div className="md:grid md:grid-cols-[minmax(0,1fr)_20rem] md:items-start md:gap-6 xl:grid-cols-[minmax(0,1fr)_23rem]">
        <ProductPicker
          title="Vender"
          inTicket={inTicket}
          onPick={pick}
          actions={
            // The day's takings at a glance wherever the column has room; the count with them
            // where it has more.
            <Link
              to="/vender/hoy"
              aria-label={`Ventas de hoy: ${summary}`}
              className={barActionClass()}
            >
              <ReceiptText aria-hidden="true" className="size-5" />
              Hoy
              <span className="hidden tabular-nums @lg:inline">· {total}</span>
            </Link>
          }
        />
        {/* As tall as the screen allows below the app's header (11.5rem from 768 px, as
            measured, with a margin) and above the tab bar, so «Cobrar» is in view on opening. */}
        <aside className="flex max-h-[calc(100dvh-11.5rem-var(--above-tab-bar))] flex-col max-md:hidden md:sticky md:top-3">
          <TicketPanel ticket={ticket} onWeigh={weigh} onCharge={charge} />
        </aside>
      </div>
      <TicketBar ticket={ticket} onOpen={() => setSheet(true)} />
      <Dialog
        open={sheet}
        onClose={() => setSheet(false)}
        title="Venta"
        aside={<TicketActions ticket={ticket} />}
      >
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
        key={chargeOpenings}
        open={charging}
        total={ticket?.total ?? cents(0)}
        onConfirm={async () => (await registerSale(userId)).total}
        onClose={() => setCharging(false)}
      />
    </>
  );
}
