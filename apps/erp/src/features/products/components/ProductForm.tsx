import { useState, type ReactNode } from 'react';
import { Link, useBeforeUnload, useBlocker } from 'react-router';
import { Button, buttonClass, plural } from '@qb/ui/components';
import { BottomBar } from '../../../components/BottomBar';
import { ConfirmDialog } from '../../../components/ConfirmDialog';
import type { ProductRow } from '../../../db/db.types';
import { dismissRefusal } from '../actions/save-product';
import type { Catalogue } from '../hooks/use-catalogue';
import { useProductDraft } from '../hooks/use-product-draft';
import { refusalText } from '../products';
import { ArtGalleryDialog } from './ArtGalleryDialog';
import { PhotoPicker } from './PhotoPicker';
import { PricePanel } from './PricePanel';
import { ProductFields } from './ProductFields';
import { OnlinePanel, RefusalNotice } from './SidePanels';

export interface ProductFormProps {
  catalogue: Catalogue;
  /** The product to edit; none to create one. */
  product?: ProductRow;
  /** Last in the side column: what acts at once, outside the save (its lifecycle). */
  aside?: ReactNode;
}

/**
 * Creates or edits a product, in one order both ways: who it is (its illustration first, always
 * in the same place), what it is worth and how much there is, then how it shows online and, for
 * a product that exists, its state. Two columns from 1024 px, one below. The save bar says whether there is anything to save or what to fix; leaving
 * with changes unsaved asks first. Saving works offline: the product is on this device at once
 * and a notice confirms it. State and save live in `useProductDraft`; this only lays it out.
 */
export function ProductForm({ catalogue, product, aside }: ProductFormProps) {
  const form = useProductDraft(catalogue, product);
  const { creating, dirty, saving, errorCount } = form;
  const [gallery, setGallery] = useState(false);
  // Each opening starts the gallery afresh, on the tab of the current illustration.
  const [galleryOpenings, setGalleryOpenings] = useState(0);
  const category = catalogue.categories.find(({ id }) => id === form.draft.categoryId);
  const refusal = product ? catalogue.refused.get(product.id) : undefined;

  // Leaving with changes unsaved (a tab, «Productos», the browser's back) asks first.
  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      dirty && !saving && currentLocation.pathname !== nextLocation.pathname,
  );
  useBeforeUnload((event) => {
    if (dirty) event.preventDefault();
  });

  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        void form.submit();
      }}
      className="grid gap-4 sm:gap-6"
    >
      {refusal && product && (
        <RefusalNotice
          reason={refusalText(refusal)}
          onDismiss={() => void dismissRefusal(product.id)}
        />
      )}

      <div className="grid min-w-0 items-start gap-4 sm:gap-6 lg:grid-cols-[minmax(0,1fr)_20rem] xl:grid-cols-[minmax(0,1fr)_24rem]">
        <div className="grid min-w-0 gap-4 sm:gap-6">
          <ProductFields
            form={form}
            categories={catalogue.categories}
            onChooseArt={() => {
              setGalleryOpenings((count) => count + 1);
              setGallery(true);
            }}
          />
          <PricePanel form={form} minimum={catalogue.minMarginBp} product={product} />
        </div>
        <div className="grid min-w-0 gap-4 sm:gap-6">
          <OnlinePanel form={form} shopName={catalogue.shopName} />
          {aside}
        </div>
      </div>

      <BottomBar>
        <p role="status" className="mr-auto min-w-0 text-small font-semibold">
          {errorCount > 0 ? (
            <span className="text-danger">Revisa {plural(errorCount, 'dato', 'datos')}</span>
          ) : (
            <span className="text-ink-muted">{dirty ? 'Cambios sin guardar' : 'Sin cambios'}</span>
          )}
        </p>
        {/* With changes unsaved, leaving asks first (the blocker below). */}
        <Link to="/productos" className={buttonClass('ghost')}>
          Volver
        </Link>
        <Button type="submit" disabled={saving || (!creating && !dirty)}>
          {/* Short on phones so both actions share one row; the full name is always read. */}
          <span>
            {creating ? 'Crear' : 'Guardar'}
            <span className="max-sm:sr-only">{creating ? ' producto' : ' cambios'}</span>
          </span>
        </Button>
      </BottomBar>

      <ConfirmDialog
        open={form.confirming !== undefined}
        title="¿Guardar con este precio?"
        cancelLabel="Revisar el precio"
        confirmLabel="Guardar igualmente"
        onConfirm={form.confirm}
        onClose={form.cancelConfirm}
      >
        <ul className="grid list-disc gap-1 pl-5">
          {form.confirming?.warnings.map((warning) => (
            <li key={warning}>{warning}</li>
          ))}
        </ul>
        <p className="text-small text-ink-muted">
          Puede tener sentido en una liquidación. Si no, revisa el precio.
        </p>
      </ConfirmDialog>

      <ConfirmDialog
        open={blocker.state === 'blocked'}
        title="¿Descartar los cambios?"
        cancelLabel="Seguir editando"
        confirmLabel="Descartar"
        tone="danger"
        onConfirm={() => blocker.proceed?.()}
        onClose={() => blocker.reset?.()}
      >
        <p>Lo que cambiaste en este producto no se ha guardado.</p>
      </ConfirmDialog>

      <ArtGalleryDialog
        key={galleryOpenings}
        open={gallery}
        onClose={() => setGallery(false)}
        value={form.draft.artKey}
        category={category}
        onPick={(artKey) => form.set('artKey', artKey)}
        photo={
          <PhotoPicker
            photo={form.photo}
            onChange={(sizes) => {
              form.changePhoto(sizes);
              setGallery(false);
            }}
          />
        }
      />
    </form>
  );
}
