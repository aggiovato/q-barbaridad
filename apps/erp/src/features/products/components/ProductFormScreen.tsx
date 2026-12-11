import { Link, Navigate, useParams } from 'react-router';
import { ArrowLeft } from 'lucide-react';
import { buttonClass, EmptyState } from '@qb/ui/components';
import { Notice } from '../../../components/Notice';
import { PageHeader } from '../../../components/PageHeader';
import { useCatalogue } from '../hooks/use-catalogue';
import { LifecyclePanel } from './LifecyclePanel';
import { ProductForm } from './ProductForm';

export interface ProductFormScreenProps {
  /** Only the owner edits the range; anyone else goes back to the list. */
  editable: boolean;
}

const BACK = (
  <Link to="/productos" className={buttonClass('outline')}>
    <ArrowLeft aria-hidden="true" className="size-4" />
    Productos
  </Link>
);

/** «Nuevo producto» at `/productos/nuevo`, a product's own screen at `/productos/:id`. */
export function ProductFormScreen({ editable }: ProductFormScreenProps) {
  const { id } = useParams();
  const catalogue = useCatalogue();
  if (!editable) return <Navigate to="/productos" replace />;

  if (id === undefined) {
    return (
      <>
        <PageHeader title="Nuevo producto" aside={BACK}>
          <span className="max-sm:sr-only">
            Se guarda en este dispositivo y se envía cuando haya conexión.
          </span>
        </PageHeader>
        {catalogue && <ProductForm catalogue={catalogue} />}
      </>
    );
  }
  if (!catalogue) return <PageHeader title="Producto" aside={BACK} />;

  const product = catalogue.products.find((candidate) => candidate.id === id);
  if (!product) {
    return (
      <EmptyState title="No encontramos este producto" action={BACK}>
        Puede que aún no haya llegado a este dispositivo. Sincroniza y vuelve a intentarlo.
      </EmptyState>
    );
  }
  return (
    <>
      <PageHeader title={product.name} aside={BACK}>
        <span className="max-sm:sr-only">
          Los cambios se guardan en este dispositivo y se envían cuando haya conexión.
        </span>
      </PageHeader>
      {/* Keyed by product: moving to another product starts its form afresh. */}
      <ProductForm
        key={product.id}
        catalogue={catalogue}
        product={product}
        aside={
          <LifecyclePanel
            productId={product.id}
            name={product.name}
            lifecycle={product.lifecycle}
          />
        }
      />
      {/* Its lifecycle notices, above the save bar (which floats over the tab bar on phones). */}
      <Notice className="max-lg:bottom-[calc(4.5rem+5rem+env(safe-area-inset-bottom))] lg:bottom-28" />
    </>
  );
}
