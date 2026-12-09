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
import { isLoose } from '../selling';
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
 * or the products with the sale in a bar and a sheet on phones. Everything works offline.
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

  const pick = (product: ProductRow) => {
    if (isLoose(product)) setWeighing({ product, mode: 'add' });
    else void addToTicket(product, units(1));
  };
  const weigh = (item: TicketItem) =>
    setWeighing({ product: item.product, mode: 'set', current: item.qty });
  const weighed = (amount: Qty) => {
    if (!weighing) return;
    void (weighing.mode === 'add'
      ? addToTicket(weighing.product, amount)
      : setTicketQty(weighing.product.id, amount));
    setWeighing(undefined);
  };
  const charge = () => {
    setSheet(false);
    setCharging(true);
  };

  return (
    <>
      <PageHeader
        title="Vender"
        aside={
          <Link to="/vender/hoy" className={cn(buttonClass('outline'), 'tabular-nums')}>
            <ReceiptText aria-hidden="true" className="size-4" />
            Hoy: {plural(today?.count ?? 0, 'venta', 'ventas')} ·{' '}
            {formatPrice(today?.total ?? cents(0))}
          </Link>
        }
      >
        Busca o toca un producto para añadirlo a la venta.
      </PageHeader>

      <div className="md:grid md:grid-cols-[minmax(0,1fr)_20rem] md:items-start md:gap-6 xl:grid-cols-[minmax(0,1fr)_23rem]">
        <ProductPicker inTicket={inTicket} onPick={pick} />
        <aside className="max-md:hidden md:sticky md:top-6">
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
    </>
  );
}
