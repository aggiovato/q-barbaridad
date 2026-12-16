import { cn, plural } from '@qb/ui/components';
import { Panel } from '../../../components/Panel';

/** The hours a shop day usually spans; a sale outside them widens the chart. */
const OPENS = 8;
const CLOSES = 20;

/**
 * «Ventas por hora»: one bar per hour the shop is open, the busiest in teal. Read as a sentence
 * too (its accessible name says the busiest hour), so the bars are never the only way to it.
 */
export function HourlyPanel({ byHour }: { byHour: number[] }) {
  const sold = byHour.flatMap((count, hour) => (count > 0 ? [hour] : []));
  const first = Math.min(OPENS, ...sold);
  const last = Math.max(CLOSES - 1, ...sold);
  const hours = Array.from({ length: last - first + 1 }, (_, i) => first + i);
  const top = Math.max(...byHour);
  const busiest = byHour.indexOf(top);
  const summary =
    top === 0
      ? 'Aún ninguna venta hoy.'
      : `La hora con más ventas, de ${busiest} a ${busiest + 1}: ${plural(top, 'venta', 'ventas')}.`;
  return (
    <Panel title="Ventas por hora">
      <figure className="grid gap-3">
        <div role="img" aria-label={summary} className="flex h-28 items-end gap-1">
          {hours.map((hour) => {
            const count = byHour[hour] ?? 0;
            return (
              <span
                key={hour}
                className={cn(
                  'min-h-1 flex-1 rounded-t-[6px] transition-[height] duration-500 ease-out',
                  count > 0 && count === top ? 'bg-accent' : 'bg-accent-soft',
                )}
                style={{ height: top === 0 ? '4px' : `${Math.max(4, (count / top) * 100)}%` }}
              />
            );
          })}
        </div>
        <div
          aria-hidden="true"
          className="flex justify-between text-caption text-ink-muted tabular-nums"
        >
          <span>{first}:00</span>
          <span>{last + 1}:00</span>
        </div>
        <figcaption className="text-small text-ink-muted">{summary}</figcaption>
      </figure>
    </Panel>
  );
}
