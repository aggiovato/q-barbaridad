import { CloudAlert } from 'lucide-react';
import { formatQty } from '@qb/domain';
import { Button, ChipCheckbox, cn, ProductArt, productArt } from '@qb/ui/components';
import type { CategoryRow, ProductRow } from '../../../db/db.types';
import { Callout } from '../../../components/Callout';
import { Panel } from '../../../components/Panel';
import { availableText, RECOUNT_TEXT, stockNote } from '../../../lib/stock';
import type { ProductDraftState } from '../hooks/use-product-draft';
import { draftOfferPrice } from '../products';
import { SearchPreview } from './SearchPreview';

/** «Existencias» of a product that exists: what can be sold, what is on the shelf, what is held. */
export function StockFacts({ product }: { product: ProductRow }) {
  const note = stockNote(product);
  return (
    <Panel title="Existencias">
      <dl className="grid grid-cols-2 gap-4">
        <div>
          <dt className="font-semibold text-ink-strong">Disponible</dt>
          <dd
            className={cn(
              'mt-1 text-lead font-semibold tabular-nums',
              note === 'out' && 'text-danger',
              note === 'low' && 'text-warning',
            )}
          >
            {availableText(product)}
          </dd>
        </div>
        <div>
          <dt className="font-semibold text-ink-strong">En el estante</dt>
          <dd className="mt-1 text-lead font-semibold tabular-nums">
            {formatQty(product.onHand, product.unit)}
          </dd>
        </div>
        {product.reserved > 0 && (
          <div>
            <dt className="font-semibold text-ink-strong">Reservadas</dt>
            <dd className="mt-1 text-lead font-semibold tabular-nums">
              {formatQty(product.reserved, product.unit)}
            </dd>
            <dd className="text-small text-ink-muted">En pedidos en línea abiertos.</dd>
          </div>
        )}
      </dl>
      {product.onHand < 0 && <Callout tone="danger">{RECOUNT_TEXT}</Callout>}
    </Panel>
  );
}

/** «Imagen»: the art the store shows, and the way to the gallery. */
export function ArtPanel({
  form,
  category,
  onChoose,
}: {
  form: ProductDraftState;
  category: CategoryRow | undefined;
  onChoose: () => void;
}) {
  const { artKey } = form.draft;
  return (
    <Panel title="Imagen">
      <div className="flex flex-wrap items-center gap-4">
        <span className="grid size-24 shrink-0 place-items-center rounded-card bg-well p-1.5">
          <ProductArt art={productArt(artKey, category?.slug)} sizes="96px" className="size-full" />
        </span>
        <div className="grid min-w-0 flex-1 basis-40 gap-2">
          <p className="text-small text-ink-muted">
            {artKey
              ? 'La ilustración elegida, la misma que se ve en línea.'
              : `Sin ilustración propia: se ve la de ${category ? `«${category.name}»` : 'la tienda'}.`}
          </p>
          <Button variant="outline" onClick={onChoose}>
            {artKey ? 'Cambiar ilustración' : 'Elegir ilustración'}
          </Button>
        </div>
      </div>
    </Panel>
  );
}

/** «Tienda en línea»: whether it sells online, and how its page could look in a search. */
export function OnlinePanel({ form, shopName }: { form: ProductDraftState; shopName: string }) {
  const { draft, set } = form;
  return (
    <Panel title="Tienda en línea">
      <ChipCheckbox
        label="Se vende en línea"
        checked={draft.online}
        onChange={(event) => set('online', event.target.checked)}
        className="justify-self-start"
      />
      {draft.online ? (
        <SearchPreview
          name={draft.name.trim()}
          slug={draft.slug}
          description={draft.description}
          offerPrice={draftOfferPrice(draft)}
          price={draft.price}
          shopName={shopName}
        />
      ) : (
        <p className="text-small text-ink-muted">
          Solo se vende en el mostrador: no aparece en línea ni en buscadores.
        </p>
      )}
    </Panel>
  );
}

/** What the server refused for this product, and why, until the owner has read it. */
export function RefusalNotice({ reason, onDismiss }: { reason: string; onDismiss: () => void }) {
  return (
    <Callout
      tone="danger"
      role="alert"
      Icon={CloudAlert}
      action={
        <Button variant="outline" onClick={onDismiss}>
          Entendido
        </Button>
      }
    >
      El último cambio no se guardó: {reason}. Corrígelo y guarda otra vez.
    </Callout>
  );
}
