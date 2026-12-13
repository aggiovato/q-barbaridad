// @vitest-environment happy-dom
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import type { ShopLead } from '../../features/catalog';
import { PromoBanner } from './PromoBanner';

const links = (lead: ShopLead) => {
  render(
    <MemoryRouter>
      <PromoBanner lead={lead} />
    </MemoryRouter>,
  );
  return screen.getAllByRole('link').map((link) => [link.textContent, link.getAttribute('href')]);
};

describe('PromoBanner', () => {
  it('leads to the offers while there are any', () => {
    expect(links('offers')).toEqual([
      ['Ver ofertas', '/catalogo?ofertas=1'],
      ['Catálogo', '/catalogo'],
    ]);
  });

  it('leads to the best sellers when nothing is on offer', () => {
    expect(links('best-sellers')).toEqual([
      ['Más vendidos', '/catalogo?orden=vendidos'],
      ['Catálogo', '/catalogo'],
    ]);
  });

  it('offers only the catalogue when there are neither', () => {
    expect(links('none')).toEqual([['Catálogo', '/catalogo']]);
  });
});
