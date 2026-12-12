import { Navigate, useParams } from 'react-router';
import { PackageX } from 'lucide-react';
import { EmptyState } from '@qb/ui/components';
import { IconDisc } from '../../../components/IconDisc';
import { ScreenBar } from '../../../components/ScreenBar';
import { SAVED_HERE } from '../../../lib/copy';
import { useCatalogue } from '../hooks/use-catalogue';
import { LifecyclePanel } from './LifecyclePanel';
import { ProductForm } from './ProductForm';

export interface ProductFormScreenProps {
  /** Only the owner edits the range; anyone else goes back to the list. */
  editable: boolean;
}

const BACK = { to: '/productos', label: 'Productos' };

/** «Nuevo producto» at `/productos/nuevo`, a product's own screen at `/productos/:id`. */
export function ProductFormScreen({ editable }: ProductFormScreenProps) {
  const { id } = useParams();
  const catalogue = useCatalogue();
  if (!editable) return <Navigate to="/productos" replace />;

  if (id === undefined) {
    return (
      <>
        <ScreenBar title="Nuevo producto" back={BACK} description={SAVED_HERE} />
        {catalogue && <ProductForm catalogue={catalogue} />}
      </>
    );
  }

  const product = catalogue?.products.find((candidate) => candidate.id === id);
  if (!catalogue || !product) {
    return (
      <>
        <ScreenBar title="Producto" back={BACK} />
        {catalogue && (
          <EmptyState
            level="h2"
            title="No encontramos este producto"
            art={<IconDisc Icon={PackageX} />}
          >
            Puede que aún no haya llegado a este dispositivo. Sincroniza en «Más» y vuelve a
            intentarlo.
          </EmptyState>
        )}
      </>
    );
  }
  return (
    <>
      <ScreenBar title={product.name} back={BACK} description={SAVED_HERE} />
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
    </>
  );
}
