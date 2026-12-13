// @vitest-environment happy-dom
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { EmptyState } from './EmptyState';
import { TextField } from './TextField';

describe('TextField', () => {
  it('ties the label, the hint and the error to the input', () => {
    render(
      <TextField label="Teléfono" name="phone" hint="Móvil cubano" error="Revisa el número" />,
    );
    const input = screen.getByRole('textbox', { name: 'Teléfono' });
    expect(input.getAttribute('aria-invalid')).toBe('true');
    const described = (input.getAttribute('aria-describedby') ?? '')
      .split(' ')
      .map((id) => document.getElementById(id)?.textContent);
    expect(described).toEqual(['Móvil cubano', 'Revisa el número']);
  });

  it('keeps its label when the caller gives the input an id', () => {
    render(<TextField id="product-name" label="Nombre" hint="Como en la etiqueta" />);
    const input = screen.getByRole('textbox', { name: 'Nombre' });
    expect(input.id).toBe('product-name');
    expect(document.getElementById(input.getAttribute('aria-describedby') ?? '')?.textContent).toBe(
      'Como en la etiqueta',
    );
  });

  it('reads the unit inside the field with its label, and shows it only once', () => {
    render(<TextField label="Precio" suffix="CUP" />);
    expect(screen.getByRole('textbox', { name: 'Precio (CUP)' })).toBeTruthy();
    expect(screen.getAllByText('CUP')).toHaveLength(1);
  });

  it('is plain without hint or error', () => {
    render(<TextField label="Nombre" name="name" />);
    const input = screen.getByRole('textbox', { name: 'Nombre' });
    expect(input.hasAttribute('aria-invalid')).toBe(false);
    expect(input.hasAttribute('aria-describedby')).toBe(false);
  });
});

describe('EmptyState', () => {
  it('is the page heading with one way out', () => {
    render(
      <EmptyState title="Tu cesta está vacía" action={<a href="/catalogo">Ver productos</a>}>
        Añade algo del catálogo.
      </EmptyState>,
    );
    expect(screen.getByRole('heading', { level: 1, name: 'Tu cesta está vacía' })).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Ver productos' })).toBeTruthy();
  });

  it('can be a section of a page', () => {
    render(
      <EmptyState level="h2" title="Sin pedidos" action={<a href="/">Inicio</a>}>
        Nada aún.
      </EmptyState>,
    );
    expect(screen.getByRole('heading', { level: 2, name: 'Sin pedidos' })).toBeTruthy();
  });
});
