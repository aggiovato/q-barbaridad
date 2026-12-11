import { useState } from 'react';
import type { Lifecycle, LifecycleAction } from '@qb/domain';
import { Badge, Button } from '@qb/ui/components';
import { Dialog } from '../../../components/Dialog';
import { Panel } from '../../../components/Panel';
import { notify } from '../../../lib/notice';
import { setLifecycle } from '../actions/save-product';

export interface LifecyclePanelProps {
  productId: string;
  name: string;
  lifecycle: Lifecycle;
}

const STATE: Record<
  Lifecycle,
  { badge: string; tone: 'success' | 'warning' | 'neutral'; text: string }
> = {
  active: {
    badge: 'Activo',
    tone: 'success',
    text: 'Se vende en el mostrador y, si está visible, en línea.',
  },
  paused: {
    badge: 'Pausado',
    tone: 'warning',
    text: 'No se ofrece por ahora, ni en el mostrador ni en línea. Reanúdalo cuando vuelva.',
  },
  retired: {
    badge: 'Retirado',
    tone: 'neutral',
    text: 'Ya no forma parte del catálogo. Sus ventas se conservan y puedes reactivarlo.',
  },
};

/** What each change says once done, and the change that undoes it. */
const DONE: Record<LifecycleAction, { message: (name: string) => string; undo: LifecycleAction }> =
  {
    pause: { message: (name) => `Pausaste «${name}»`, undo: 'resume' },
    resume: { message: (name) => `«${name}» vuelve a venderse`, undo: 'pause' },
    retire: { message: (name) => `Retiraste «${name}» del catálogo`, undo: 'reactivate' },
    reactivate: { message: (name) => `«${name}» vuelve al catálogo`, undo: 'retire' },
  };

/**
 * A product's place in the range: pause it while it is missing, retire it when the shop stops
 * selling it, bring it back. Never deleted: its sales keep pointing at it. It applies at once,
 * apart from the form's save, and says so; each change can be undone from its notice, and
 * retiring asks first.
 */
export function LifecyclePanel({ productId, name, lifecycle }: LifecyclePanelProps) {
  const [confirming, setConfirming] = useState(false);
  const state = STATE[lifecycle];

  const act = async (action: LifecycleAction) => {
    await setLifecycle(productId, action);
    const done = DONE[action];
    notify(done.message(name), () => setLifecycle(productId, done.undo));
  };

  return (
    <Panel title="Estado" aside={<Badge tone={state.tone}>{state.badge}</Badge>}>
      <p className="text-small text-ink-muted">{state.text} Estos cambios se aplican al momento.</p>
      <div className="flex flex-wrap gap-2">
        {lifecycle === 'active' && (
          <Button variant="outline" onClick={() => void act('pause')}>
            Pausar
          </Button>
        )}
        {lifecycle === 'paused' && <Button onClick={() => void act('resume')}>Reanudar</Button>}
        {lifecycle !== 'retired' && (
          <Button variant="ghost" onClick={() => setConfirming(true)}>
            Retirar del catálogo
          </Button>
        )}
        {lifecycle === 'retired' && (
          <Button onClick={() => void act('reactivate')}>Reactivar</Button>
        )}
      </div>

      <Dialog
        open={confirming}
        onClose={() => setConfirming(false)}
        title="¿Retirar este producto?"
      >
        <div className="grid gap-4 p-5">
          <p>
            «{name}» dejará de venderse en el mostrador y en línea. Sus ventas se conservan, y
            puedes reactivarlo cuando quieras.
          </p>
          <div className="flex flex-wrap justify-end gap-2">
            {/* The safe choice takes the focus: Enter on opening never retires by accident. */}
            <Button variant="outline" data-autofocus onClick={() => setConfirming(false)}>
              Cancelar
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                setConfirming(false);
                void act('retire');
              }}
            >
              Retirar
            </Button>
          </div>
        </div>
      </Dialog>
    </Panel>
  );
}
