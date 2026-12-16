import { Link } from 'react-router';
import { CircleCheck, CloudAlert, CloudUpload } from 'lucide-react';
import { Badge, plural } from '@qb/ui/components';
import { Panel } from '../../../components/Panel';
import type { OrderRow, ProductRow } from '../../../db/db.types';
import { availableText, stockNote } from '../../../lib/stock';
import { formatTime } from '../../../lib/time';

export interface AttentionPanelProps {
  orders: OrderRow[];
  running: ProductRow[];
  unsent: number;
  refused: number;
  /** Whether a product's row opens it (only the owner edits the range). */
  editsRange: boolean;
}

const ROW = 'flex min-h-control items-center gap-3 rounded-control px-3 py-2';
const LINK = `${ROW} -mx-3 hover:bg-canvas focus-visible:focus-ring`;

/**
 * «Por atender»: what waits for the shop today, each with the way to it. Store orders first (a
 * customer is coming), then products out or running out, then changes not sent or refused.
 */
export function AttentionPanel({
  orders,
  running,
  unsent,
  refused,
  editsRange,
}: AttentionPanelProps) {
  const nothing = orders.length === 0 && running.length === 0 && unsent === 0 && refused === 0;
  return (
    <Panel title="Por atender">
      {nothing ? (
        <p className="flex items-center gap-2 text-ink-muted">
          <CircleCheck aria-hidden="true" className="size-5 text-success" />
          Nada pendiente por ahora.
        </p>
      ) : (
        <ul className="grid gap-1">
          {orders.slice(0, 4).map((order) => (
            <li key={order.id}>
              <Link to="/pedidos" className={LINK}>
                <span className="font-bold tracking-wide tabular-nums">{order.code}</span>
                <span className="min-w-0 flex-1 truncate text-ink-muted">{order.customerName}</span>
                {order.status === 'ready' ? (
                  <Badge tone="success">Preparado</Badge>
                ) : (
                  <span className="text-small whitespace-nowrap text-ink-muted">
                    vence {formatTime(order.expiresAt)}
                  </span>
                )}
              </Link>
            </li>
          ))}
          {orders.length > 4 && (
            <li className="px-3 text-small text-ink-muted">
              y {plural(orders.length - 4, 'pedido más', 'pedidos más')}
            </li>
          )}
          {running.slice(0, 4).map((product) => {
            const body = (
              <>
                <span className="min-w-0 flex-1 truncate font-semibold">{product.name}</span>
                <span
                  className={
                    stockNote(product) === 'out'
                      ? 'font-semibold text-danger'
                      : 'font-semibold text-warning'
                  }
                >
                  {availableText(product)}
                </span>
              </>
            );
            return (
              <li key={product.id}>
                {editsRange ? (
                  <Link to={`/productos/${product.id}`} className={LINK}>
                    {body}
                  </Link>
                ) : (
                  <div className={ROW}>{body}</div>
                )}
              </li>
            );
          })}
          {unsent > 0 && (
            <li className={ROW}>
              <CloudUpload aria-hidden="true" className="size-5 text-ink-muted" />
              <span className="text-ink-muted">
                {plural(unsent, 'cambio', 'cambios')} por enviar; se envían solos.
              </span>
            </li>
          )}
          {refused > 0 && (
            <li>
              <Link to="/productos" className={LINK}>
                <CloudAlert aria-hidden="true" className="size-5 text-danger" />
                <span className="font-semibold text-danger">
                  {plural(refused, 'cambio no se guardó', 'cambios no se guardaron')}
                </span>
              </Link>
            </li>
          )}
        </ul>
      )}
    </Panel>
  );
}
