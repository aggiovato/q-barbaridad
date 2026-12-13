import { CloudAlert, Lock } from 'lucide-react';
import { Button, ChipCheckbox, TextArea, TextField } from '@qb/ui/components';
import { Callout } from '../../../components/Callout';
import { Panel } from '../../../components/Panel';
import { fieldId, type ProductDraftState } from '../hooks/use-product-draft';
import { STORE_HOST } from '../products.constants';
import { draftOfferPrice } from '../products';
import { SearchPreview } from './SearchPreview';

/**
 * «Tienda en línea»: whether it sells online (the switch in the header), its link (suggested
 * from the name and changeable only while creating, then fixed with a lock so shared links keep
 * working), the description customers read, and how it could look in a search.
 */
export function OnlinePanel({ form, shopName }: { form: ProductDraftState; shopName: string }) {
  const { draft, set, errors, creating } = form;
  return (
    <Panel
      title="Tienda en línea"
      aside={
        <ChipCheckbox
          label="Se vende"
          aria-label="Se vende en línea"
          checked={draft.online}
          onChange={(event) => set('online', event.target.checked)}
        />
      }
    >
      {!draft.online && (
        <p className="text-small text-ink-muted">Solo en el mostrador: no aparece en línea.</p>
      )}
      {creating && form.editingSlug ? (
        <TextField
          id={fieldId('slug')}
          label="Enlace"
          hint={`${STORE_HOST}/producto/${draft.slug || '…'} · No cambia después.`}
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          maxLength={60}
          value={draft.slug}
          error={errors.slug}
          onChange={(event) => {
            set('slugEdited', true);
            set('slug', event.target.value.toLowerCase());
          }}
        />
      ) : (
        <p className="flex flex-wrap items-center gap-x-2 text-small text-ink-muted">
          {!creating && <Lock aria-hidden="true" className="size-3.5 shrink-0" />}
          <span className="min-w-0 break-all">
            {STORE_HOST}/producto/
            <strong className="font-semibold text-ink">{draft.slug || '…'}</strong>
          </span>
          {creating ? (
            <button
              type="button"
              onClick={form.editSlug}
              className="-my-3 inline-flex h-control items-center rounded-control px-2 font-semibold text-accent-text hover:underline focus-visible:focus-ring"
            >
              Cambiar<span className="sr-only"> el enlace</span>
            </button>
          ) : (
            <span className="sr-only">
              El enlace no cambia, para que los compartidos sigan funcionando.
            </span>
          )}
        </p>
      )}
      <TextArea
        id={fieldId('description')}
        label="Descripción"
        placeholder="Opcional. Una frase que lean los clientes."
        rows={3}
        maxLength={500}
        value={draft.description}
        error={errors.description}
        onChange={(event) => set('description', event.target.value)}
      />
      {draft.online && (
        <SearchPreview
          name={draft.name.trim()}
          slug={draft.slug}
          description={draft.description}
          offerPrice={draftOfferPrice(draft)}
          price={draft.price}
          shopName={shopName}
        />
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
