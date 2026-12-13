// @vitest-environment happy-dom
import { render, screen } from '@testing-library/react';
import type { ReactNode } from 'react';
import { MemoryRouter } from 'react-router';
import { cents } from '@qb/domain';
import { describe, expect, it } from 'vitest';
import { NoResults } from './NoResults';
import { Price } from './Price';
import { ProductPicture } from './ProductPicture';

const inRouter = (ui: ReactNode) => render(<MemoryRouter>{ui}</MemoryRouter>);
const link = (name: string | RegExp) => screen.getByRole('link', { name });

describe('Price', () => {
  it('says «Antes» before the struck list price, for screen readers', () => {
    const { container } = render(<Price price={cents(38000)} listPrice={cents(42000)} />);
    expect(container.querySelector('.line-through')?.textContent).toMatch(/^Antes /);
    expect(container.querySelector('.sr-only')?.textContent).toBe('Antes ');
  });

  it('shows only the price off offer', () => {
    const { container } = render(<Price price={cents(26000)} />);
    expect(container.textContent).not.toContain('Antes');
  });
});

describe('NoResults', () => {
  it('leads with dropping the filters when they hide results', () => {
    inRouter(<NoResults q="" rescue={{ kind: 'filters', to: '/catalogo/alimentos', count: 6 }} />);
    expect(
      screen.getByRole('heading', { name: 'No hay productos con estos filtros' }),
    ).toBeTruthy();
    expect(screen.getByText('Hay 6 resultados sin los filtros.')).toBeTruthy();
    expect(link(/Quitar filtros/).getAttribute('href')).toBe('/catalogo/alimentos');
  });

  it('offers the whole catalog when the search found something elsewhere', () => {
    inRouter(
      <NoResults
        q="jabón"
        scope="Alimentos"
        rescue={{ kind: 'category', to: '/catalogo?q=jab%C3%B3n', count: 1 }}
      />,
    );
    expect(
      screen.getByRole('heading', { name: 'No encontramos «jabón» en Alimentos' }),
    ).toBeTruthy();
    expect(screen.getByText('Hay 1 resultado en otras categorías.')).toBeTruthy();
    expect(link(/Buscar en todo el catálogo/).getAttribute('href')).toBe('/catalogo?q=jab%C3%B3n');
    expect(screen.queryByText(/Prueba con/)).toBeNull();
  });

  it('suggests words that find something when nothing would', () => {
    inRouter(<NoResults q="zzz" rescue={null} />);
    expect(screen.getByText(/Revisa cómo está escrito/)).toBeTruthy();
    expect(link('Ver todo el catálogo').getAttribute('href')).toBe('/catalogo');
    expect(link('arroz').getAttribute('href')).toBe('/catalogo?q=arroz');
    expect(screen.getByText(/Prueba con/).textContent).toBe(
      'Prueba con arroz, jabón, café o libreta.',
    );
  });
});

describe('ProductPicture', () => {
  it('shows the photo, both sizes, when there is one, else the illustration', () => {
    const { container, rerender } = render(
      <ProductPicture
        product={{
          art: 'rice',
          photo: { src: 'https://api.test/p-512', srcSet: 'a 256w, b 512w' },
        }}
        sizes="160px"
      />,
    );
    const img = container.querySelector('img');
    expect(img?.getAttribute('src')).toBe('https://api.test/p-512');
    expect(img?.getAttribute('srcset')).toBe('a 256w, b 512w');
    rerender(<ProductPicture product={{ art: 'rice' }} sizes="160px" />);
    expect(container.querySelector('img')?.getAttribute('src')).toMatch(/\/art\/rice/);
  });
});
