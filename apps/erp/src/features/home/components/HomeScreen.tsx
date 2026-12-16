import { pageTitle } from '../../../lib/page-title';
import { useDay } from '../hooks/use-day';
import { AttentionPanel } from './AttentionPanel';
import { BestSellersPanel } from './BestSellersPanel';
import { DayBand } from './DayBand';
import { HourlyPanel } from './HourlyPanel';

export interface HomeScreenProps {
  /** Whether a product opens from here (only the owner edits the range). */
  editsRange: boolean;
}

/**
 * «Inicio»: the day at a glance, from this device's copy (offline included). The day's column on
 * the brand band with its wavy edge leads; beside it (below it on phones and tablets), what waits,
 * what sells most today and the sales by hour.
 */
export function HomeScreen({ editsRange }: HomeScreenProps) {
  const day = useDay();
  return (
    <>
      <title>{pageTitle('Inicio')}</title>
      <h1 className="sr-only">Inicio</h1>
      {day && (
        <div className="lg:grid lg:grid-cols-[minmax(19rem,24rem)_minmax(0,1fr)] lg:items-start lg:gap-20">
          <DayBand
            now={day.now}
            total={day.total}
            count={day.count}
            margin={day.margin}
            openOrders={day.orders.length}
            unsent={day.unsent}
          />
          <div className="grid min-w-0 gap-4 sm:gap-6">
            <AttentionPanel
              orders={day.orders}
              running={day.running}
              unsent={day.unsent}
              refused={day.refused}
              editsRange={editsRange}
            />
            <BestSellersPanel bestSellers={day.bestSellers} />
            <HourlyPanel byHour={day.byHour} />
          </div>
        </div>
      )}
    </>
  );
}
