// @vitest-environment happy-dom
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, createRoutesStub, useLocation } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { EmptyState } from './EmptyState';
import { SearchForm } from './layout/SearchForm';

describe('EmptyState', () => {
  it('is the page heading with one way out', () => {
    render(
      <MemoryRouter>
        <EmptyState
          title="Tu cesta está vacía"
          action={{ to: '/catalogo', label: 'Ver productos' }}
        >
          Añade algo del catálogo.
        </EmptyState>
      </MemoryRouter>,
    );
    expect(screen.getByRole('heading', { level: 1, name: 'Tu cesta está vacía' })).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Ver productos' }).getAttribute('href')).toBe(
      '/catalogo',
    );
  });

  it('can be a section of a page', () => {
    render(
      <MemoryRouter>
        <EmptyState level="h2" title="Sin pedidos" action={{ to: '/', label: 'Inicio' }}>
          Nada aún.
        </EmptyState>
      </MemoryRouter>,
    );
    expect(screen.getByRole('heading', { level: 2, name: 'Sin pedidos' })).toBeTruthy();
  });
});

describe('SearchForm', () => {
  function Results() {
    const { pathname, search } = useLocation();
    return <p data-testid="at">{decodeURIComponent(pathname + search)}</p>;
  }

  function renderAt(url: string, wide: boolean) {
    vi.stubGlobal('matchMedia', (query: string) => ({
      matches: query.includes('min-width') ? wide : false,
      addEventListener: () => {},
      removeEventListener: () => {},
    }));
    const Stub = createRoutesStub([
      { path: '/', Component: SearchForm },
      {
        path: '/catalogo',
        Component: () => (
          <>
            <SearchForm />
            <Results />
          </>
        ),
      },
    ]);
    return render(<Stub initialEntries={[url]} />);
  }
  const field = () => screen.getByRole('searchbox', { name: 'Buscar productos' });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('shows the search and the scope of the URL', async () => {
    renderAt('/catalogo?q=café&categoria=alimentos', true);
    await waitFor(() => expect((field() as HTMLInputElement).value).toBe('café'));
    expect(screen.getByRole('combobox').textContent).toContain('Alimentos');
  });

  it('searches within the picked category on a wide screen', async () => {
    const user = userEvent.setup();
    renderAt('/', true);
    await user.click(await screen.findByRole('combobox'));
    await user.click(screen.getByRole('option', { name: 'Aseo' }));
    await user.type(field(), 'jabón{Enter}');
    expect((await screen.findByTestId('at')).textContent).toBe('/catalogo?categoria=aseo&q=jabón');
  });

  // happy-dom neither drops a disabled fieldset's controls from FormData nor matches them as
  // :disabled (browsers do both), so the phone's search reaching the whole catalog is checked in
  // e2e, in Chromium.
  it('disables the hidden scope on a phone, so a search covers the catalog', () => {
    renderAt('/catalogo?categoria=aseo', false);
    expect(screen.getByRole('group').hasAttribute('disabled')).toBe(true);
  });

  it('«/» jumps to the field, but not while typing in it', async () => {
    const user = userEvent.setup();
    renderAt('/', true);
    await screen.findByRole('combobox');
    await user.keyboard('/');
    expect(document.activeElement).toBe(field());
    await user.keyboard('a/b');
    expect((field() as HTMLInputElement).value).toBe('a/b');
  });
});
