// @vitest-environment happy-dom
import 'fake-indexeddb/auto';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { uuidv7 } from '@qb/contracts';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Notice } from '../../../components/Notice';
import { db } from '../../../db/database';
import { id } from '../../../test/fake-api';
import { product, renderAt, seed, SETTINGS } from '../../../test/fixtures';
import { recordCommand } from '../../sync';
import { ProductFormScreen } from './ProductFormScreen';
import { ProductsScreen } from './ProductsScreen';

// happy-dom draws no canvas: the photo is «made small» by a stand-in; Playwright runs the real one.
vi.mock('../photo', () => ({
  photoSizes: vi.fn(async (file: Blob) => {
    if (file.type === 'image/heic') throw new Error('not readable');
    return {
      small: new Blob(['s'], { type: 'image/webp' }),
      large: new Blob(['l'], { type: 'image/webp' }),
    };
  }),
}));

const RICE = product({
  id: id(101),
  name: 'Arroz',
  slug: 'arroz',
  unit: 'lb',
  lastCost: 19500,
  price: 26000,
  onHand: 40000,
});
const COFFEE = product({
  id: id(102),
  name: 'Café molido',
  slug: 'cafe-molido',
  sku: 'CAF-250',
  unit: 'u',
  lastCost: 90000,
  price: 135000,
  offerPrice: 120000,
  onHand: 2000,
});
const SOAP = product({
  id: id(103),
  name: 'Jabón',
  slug: 'jabon',
  unit: 'u',
  online: false,
  lifecycle: 'paused',
  onHand: 3000,
});

beforeEach(() => seed({ products: [RICE, COFFEE, SOAP] }));

const list = (editable = true) =>
  renderAt('/productos', <ProductsScreen editable={editable} />, {
    also: ['/productos/nuevo', '/productos/:id'],
  });

function form(path: string) {
  // As in the app: «nuevo» is its own route, and the notice lives outside the screens (the shell).
  renderAt(path, <ProductFormScreen editable />, {
    pattern: path === '/productos/nuevo' ? path : '/productos/:id',
    also: ['/productos'],
  });
  render(<Notice />);
}

describe('the catalogue list', () => {
  it('lists products by name with margins for the owner, and filters by low stock', async () => {
    list();
    const table = await screen.findByRole('table');
    const names = within(table)
      .getAllByRole('link')
      .map((link) => link.textContent);
    expect(names).toEqual(['Arroz', 'Café molido', 'Jabón']);
    expect(within(table).getByText('Margen')).toBeTruthy();
    expect(within(table).getAllByText('Pausado').length).toBeGreaterThan(0);

    await userEvent.click(screen.getByRole('checkbox', { name: 'Pocas existencias' }));
    await waitFor(() =>
      expect(
        within(screen.getByRole('table'))
          .getAllByRole('link')
          .map((l) => l.textContent),
      ).toEqual(['Café molido', 'Jabón']),
    );
  });

  it('marks what is unsent and what the server refused', async () => {
    await recordCommand('product.edit', { productId: RICE.id, price: 27000 });
    await db.rejected.put({
      id: uuidv7(),
      command: {
        id: uuidv7(),
        type: 'product.edit',
        at: Date.now(),
        payload: { productId: COFFEE.id, sku: 'X' },
      },
      code: 'sku_taken',
      message: 'taken',
      at: Date.now(),
    });
    list();
    expect((await screen.findAllByText('Por enviar')).length).toBeGreaterThan(0);
    expect(screen.getAllByText('No se guardó').length).toBeGreaterThan(0);
  });

  it('only informs the assistant: no way to add, no margins, rows that do not open', async () => {
    list(false);
    const table = await screen.findByRole('table');
    expect(screen.queryByRole('link', { name: /Nuevo/ })).toBeNull();
    expect(within(table).queryByText('Margen')).toBeNull();
    expect(within(table).queryAllByRole('link')).toEqual([]);
  });

  it('offers to clear just the search when only a search found nothing', async () => {
    list();
    await userEvent.type(await screen.findByRole('searchbox', { name: 'Buscar productos' }), 'zzz');
    // The empty state's way out (the field's own clear button has the same name and job).
    const clear = await screen.findAllByRole('button', { name: 'Borrar la búsqueda' });
    await userEvent.click(clear.at(-1) as HTMLElement);
    expect(await screen.findByRole('table')).toBeTruthy();
  });
});

describe('creating a product', () => {
  it('suggests the link from the name, says what is missing, then saves and confirms', async () => {
    form('/productos/nuevo');
    const name = await screen.findByLabelText('Nombre');
    await userEvent.click(screen.getByRole('button', { name: /^Crear/ }));
    expect(document.activeElement).toBe(name);
    expect(screen.getByText('Revisa 4 datos')).toBeTruthy();

    await userEvent.type(name, 'Café molido');
    expect(screen.getByText('cafe-molido-2')).toBeTruthy();
    // The link can be chosen while creating; a name typed after that no longer rewrites it.
    await userEvent.click(screen.getByRole('button', { name: 'Cambiar el enlace' }));
    const link = await screen.findByLabelText('Enlace');
    expect(document.activeElement).toBe(link);
    await userEvent.clear(link);
    await userEvent.type(link, 'Cafe Cubano');
    expect((link as HTMLInputElement).value).toBe('cafe cubano');
    await userEvent.clear(link);
    await userEvent.type(link, 'cafe-cubano');
    await userEvent.type(name, ' 250 g');
    expect((link as HTMLInputElement).value).toBe('cafe-cubano');
    await userEvent.click(screen.getByRole('combobox', { name: /^Categoría/ }));
    await userEvent.click(screen.getByRole('option', { name: 'Alimentos' }));
    await userEvent.type(screen.getByLabelText('Costo (CUP)'), '900');
    await userEvent.type(screen.getByLabelText('Precio (CUP)'), '1.250');
    await userEvent.type(screen.getByLabelText('Hay ahora (u)'), '8');
    await userEvent.click(screen.getByRole('button', { name: /^Crear/ }));

    expect(await screen.findByText('En /productos')).toBeTruthy();
    expect(await screen.findByText('Creaste «Café molido 250 g»')).toBeTruthy();
    const created = (await db.products.toArray()).find((each) => each.slug === 'cafe-cubano');
    expect(created).toMatchObject({ name: 'Café molido 250 g', price: 125000, onHand: 8000 });
  });
});

describe('editing a product', () => {
  it('keeps «Guardar» off until something changes', async () => {
    form(`/productos/${RICE.id}`);
    const save = await screen.findByRole('button', { name: /^Guardar/ });
    expect(save.hasAttribute('disabled')).toBe(true);
    await userEvent.clear(screen.getByLabelText('Precio (CUP)'));
    await userEvent.type(screen.getByLabelText('Precio (CUP)'), '280');
    expect(save.hasAttribute('disabled')).toBe(false);
    expect(screen.getByText('Cambios sin guardar')).toBeTruthy();
  });

  it('asks before saving a price under the shop’s minimum, and saves only when told to', async () => {
    await seed({
      products: [RICE],
      settings: { ...SETTINGS, minMarginBp: 3000 } as typeof SETTINGS,
    });
    form(`/productos/${RICE.id}`);
    const price = await screen.findByLabelText('Precio (CUP)');
    await userEvent.clear(price);
    await userEvent.type(price, '210');
    await userEvent.click(screen.getByRole('button', { name: /^Guardar/ }));
    expect(await screen.findByRole('heading', { name: '¿Guardar con este precio?' })).toBeTruthy();
    expect(document.activeElement?.textContent).toBe('Revisar el precio');

    await userEvent.click(screen.getByRole('button', { name: 'Guardar igualmente' }));
    expect(await screen.findByText('En /productos')).toBeTruthy();
    expect((await db.products.get(RICE.id))?.price).toBe(21000);
  });

  it('puts a product on offer by a percent, shows the price it leaves, and queues it', async () => {
    form(`/productos/${RICE.id}`);
    await userEvent.click(await screen.findByRole('checkbox', { name: 'En oferta' }));
    await userEvent.type(screen.getByLabelText('Descuento (%)'), '10');
    // 10 % off 260 CUP is 234 CUP.
    expect(screen.getByText(/Queda en/).textContent).toBe('Queda en 234 CUP');
    await userEvent.click(screen.getByRole('button', { name: /^Guardar/ }));
    expect(await screen.findByText('En /productos')).toBeTruthy();
    expect(await db.products.get(RICE.id)).toMatchObject({
      offer: { active: true, percent: 10 },
      offerPrice: 23400,
    });
    const [queued] = await db.outbox.toArray();
    expect(queued?.command.payload).toEqual({
      productId: RICE.id,
      offer: { active: true, percent: 10 },
    });
  });

  it('asks before leaving with changes unsaved, and stays when told to', async () => {
    form(`/productos/${RICE.id}`);
    const price = await screen.findByLabelText('Precio (CUP)');
    await userEvent.type(price, '5');
    await userEvent.click(screen.getByRole('link', { name: 'Volver a Productos' }));
    expect(await screen.findByRole('heading', { name: '¿Descartar los cambios?' })).toBeTruthy();

    await userEvent.click(screen.getByRole('button', { name: 'Seguir editando' }));
    expect(screen.queryByText('En /productos')).toBeNull();

    await userEvent.click(screen.getByRole('link', { name: 'Volver a Productos' }));
    await userEvent.click(await screen.findByRole('button', { name: 'Descartar' }));
    expect(await screen.findByText('En /productos')).toBeTruthy();
  });

  it('pauses at once, and «Deshacer» resumes', async () => {
    form(`/productos/${RICE.id}`);
    await userEvent.click(await screen.findByRole('button', { name: 'Pausar' }));
    expect(await screen.findByText('Pausaste «Arroz»')).toBeTruthy();
    await waitFor(async () => expect((await db.products.get(RICE.id))?.lifecycle).toBe('paused'));
    await userEvent.click(screen.getByRole('button', { name: 'Deshacer' }));
    await waitFor(async () => expect((await db.products.get(RICE.id))?.lifecycle).toBe('active'));
  });

  it('retires only after asking, and brings it back', async () => {
    form(`/productos/${RICE.id}`);
    await userEvent.click(await screen.findByRole('button', { name: 'Retirar del catálogo' }));
    expect(await screen.findByRole('heading', { name: '¿Retirar este producto?' })).toBeTruthy();
    expect(document.activeElement?.textContent).toBe('Cancelar');
    await userEvent.click(screen.getByRole('button', { name: 'Retirar' }));
    await waitFor(async () => expect((await db.products.get(RICE.id))?.lifecycle).toBe('retired'));
    await userEvent.click(await screen.findByRole('button', { name: 'Reactivar' }));
    await waitFor(async () => expect((await db.products.get(RICE.id))?.lifecycle).toBe('active'));
  });

  it('shows the link fixed once the product exists', async () => {
    form(`/productos/${RICE.id}`);
    expect(
      await screen.findByText('El enlace no cambia, para que los compartidos sigan funcionando.'),
    ).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Cambiar el enlace' })).toBeNull();
  });

  it('says so when the product is not on this device', async () => {
    form(`/productos/${id(999)}`);
    expect(
      await screen.findByRole('heading', { name: 'No encontramos este producto' }),
    ).toBeTruthy();
  });
});

describe('a product’s photo', () => {
  const photo = (type = 'image/jpeg') => new File(['x'], 'foto.jpg', { type });

  it('is taken in the image dialog, shown at once and queued with the save', async () => {
    form(`/productos/${RICE.id}`);
    await userEvent.click(await screen.findByRole('button', { name: /^Cambiar la imagen/ }));
    expect(screen.getByRole('heading', { name: 'Imagen del producto' })).toBeTruthy();
    await userEvent.upload(screen.getByLabelText('Hacer o subir una foto'), photo());
    // The dialog closes and the form shows the photo, not yet saved.
    await waitFor(() =>
      expect(screen.queryByRole('heading', { name: 'Imagen del producto' })).toBeNull(),
    );
    expect(screen.getByText('Cambios sin guardar')).toBeTruthy();
    expect(await db.photos.count()).toBe(0);

    await userEvent.click(screen.getByRole('button', { name: /^Guardar/ }));
    expect(await screen.findByText('En /productos')).toBeTruthy();
    const [queued] = await db.photos.toArray();
    expect(queued).toMatchObject({ productId: RICE.id });
    expect(queued?.sizes).not.toBeNull();
  });

  it('can be taken away, back to the illustration', async () => {
    await db.products.update(RICE.id, { imageUrl: 'https://api.test/images/products/a/b-512' });
    form(`/productos/${RICE.id}`);
    await userEvent.click(await screen.findByRole('button', { name: /^Cambiar la imagen/ }));
    expect(screen.getByRole('img', { name: 'La foto actual' })).toBeTruthy();
    await userEvent.click(screen.getByRole('button', { name: 'Quitar la foto' }));
    await userEvent.click(screen.getByRole('button', { name: /^Guardar/ }));
    expect(await screen.findByText('En /productos')).toBeTruthy();
    expect((await db.photos.toArray())[0]).toMatchObject({ productId: RICE.id, sizes: null });
  });

  it('says so when a file cannot be read, and keeps the dialog open', async () => {
    form(`/productos/${RICE.id}`);
    await userEvent.click(await screen.findByRole('button', { name: /^Cambiar la imagen/ }));
    await userEvent.upload(screen.getByLabelText('Hacer o subir una foto'), photo('image/heic'));
    expect(await screen.findByText(/No pudimos leer esa foto/)).toBeTruthy();
    expect(screen.getByText('Sin cambios')).toBeTruthy();
  });
});
