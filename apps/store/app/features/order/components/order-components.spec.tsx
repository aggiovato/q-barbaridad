// @vitest-environment happy-dom
import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { getProduct, type Product } from '../../catalog';
import { clearOrder, removeLine, setQuantity, useOrderLines } from '../order-store';
import { AddToOrder } from './AddToOrder';
import { Field } from './Field';
import { OrderToast } from './OrderToast';
import { StockBadge } from './StockBadge';

const product = (slug: string): Product => {
  const found = getProduct(slug);
  if (!found) throw new Error(`no product ${slug}`);
  return found;
};
const rice = product('arroz'); // 40 in stock
const coffee = product('cafe-molido'); // 3 in stock
const milk = product('leche-en-polvo'); // sold out

beforeEach(() => {
  localStorage.clear();
  act(() => clearOrder());
});

describe('StockBadge', () => {
  it.each([
    ['sold out', milk, 0, 'Agotado'],
    ['plenty', rice, 0, 'Disponible'],
    ['few left', coffee, 0, 'Quedan 3'],
    ['few left beyond the basket', coffee, 1, 'Quedan 2 más'],
    ['all in the basket', coffee, 3, 'Tienes todas las unidades'],
  ] as const)('%s', (_, item, inBasket, text) => {
    if (inBasket) act(() => setQuantity(item, inBasket));
    render(<StockBadge product={item} />);
    expect(screen.getByText(text)).toBeTruthy();
  });
});

describe('AddToOrder', () => {
  it('turns «Añadir» into the stepper, focus on its «+», and back at zero', async () => {
    const user = userEvent.setup();
    render(<AddToOrder product={rice} />);
    await user.click(screen.getByRole('button', { name: 'Añadir Arroz a la cesta' }));
    const plus = screen.getByRole('button', { name: 'Añadir uno de Arroz' });
    expect(document.activeElement).toBe(plus);
    expect(screen.getByRole('status', { name: '1 de Arroz' })).toBeTruthy();

    await user.click(screen.getByRole('button', { name: 'Quitar Arroz de la cesta' }));
    expect(document.activeElement).toBe(
      screen.getByRole('button', { name: 'Añadir Arroz a la cesta' }),
    );
  });

  it('stops at the stock', async () => {
    const user = userEvent.setup();
    act(() => setQuantity(coffee, 3));
    render(<AddToOrder product={coffee} />);
    const plus = screen.getByRole('button', { name: 'Añadir uno de Café molido' });
    expect((plus as HTMLButtonElement).disabled).toBe(true);
    await user.click(plus);
    expect(screen.getByRole('status', { name: '3 de Café molido' })).toBeTruthy();
  });

  it('shows a note, not a button, when sold out', () => {
    render(<AddToOrder product={milk} />);
    expect(screen.queryByRole('button')).toBeNull();
    expect(screen.getByText('Agotado')).toBeTruthy();
  });
});

describe('Field', () => {
  it('ties the label, the hint and the error to the input', () => {
    render(<Field label="Teléfono" name="phone" hint="Móvil cubano" error="Revisa el número" />);
    const input = screen.getByRole('textbox', { name: 'Teléfono' });
    expect(input.getAttribute('aria-invalid')).toBe('true');
    const described = (input.getAttribute('aria-describedby') ?? '')
      .split(' ')
      .map((id) => document.getElementById(id)?.textContent);
    expect(described).toEqual(['Móvil cubano', 'Revisa el número']);
  });

  it('is plain without hint or error', () => {
    render(<Field label="Nombre" name="name" />);
    const input = screen.getByRole('textbox', { name: 'Nombre' });
    expect(input.hasAttribute('aria-invalid')).toBe(false);
    expect(input.hasAttribute('aria-describedby')).toBe(false);
  });
});

describe('OrderToast', () => {
  function Lines() {
    return (
      <p data-testid="lines">
        {useOrderLines()
          .map((line) => line.slug)
          .join(',')}
      </p>
    );
  }
  const renderToast = () =>
    render(
      <MemoryRouter>
        <OrderToast />
        <Lines />
      </MemoryRouter>,
    );
  const toast = () => screen.getByRole('status');

  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('confirms an add and closes by itself', () => {
    renderToast();
    act(() => setQuantity(rice, 2));
    expect(toast().textContent).toContain('Arroz añadido · 2 artículos');
    expect(screen.getByRole('link', { name: 'Ver cesta' }).getAttribute('href')).toBe('/carrito');
    act(() => vi.advanceTimersByTime(3500));
    expect(toast().textContent).toBe('');
  });

  it('stays while the pointer is on it, and closes when it leaves', () => {
    renderToast();
    act(() => setQuantity(rice, 1));
    const card = toast().firstElementChild as HTMLElement;
    fireEvent.pointerEnter(card);
    act(() => vi.advanceTimersByTime(10_000));
    expect(toast().textContent).toContain('Arroz añadido');
    fireEvent.pointerLeave(card);
    expect(toast().textContent).toBe('');
  });

  it('keeps a removal made from the keyboard until closed, and undoes it', () => {
    act(() => {
      setQuantity(rice, 1);
      setQuantity(coffee, 1);
    });
    renderToast();
    fireEvent.keyDown(document.body, { key: 'Enter' });
    act(() => removeLine('arroz'));
    act(() => vi.advanceTimersByTime(60_000));
    expect(toast().textContent).toContain('Quitaste Arroz de la cesta');
    fireEvent.click(screen.getByRole('button', { name: 'Deshacer' }));
    expect(screen.getByTestId('lines').textContent).toBe('arroz,cafe-molido');
    expect(toast().textContent).toBe('');
  });

  it('closes a removal made with the mouse after a while', () => {
    act(() => setQuantity(rice, 1));
    renderToast();
    // Focus stays on another control, so the toast does not move it to «Deshacer»: happy-dom
    // counts focus moved by script as :focus-visible, which browsers do not after a click (the
    // e2e covers that path in Chromium).
    const elsewhere = document.body.appendChild(document.createElement('button'));
    elsewhere.focus();
    fireEvent.pointerDown(elsewhere);
    act(() => removeLine('arroz'));
    act(() => vi.advanceTimersByTime(5999));
    expect(toast().textContent).toContain('Quitaste Arroz');
    act(() => vi.advanceTimersByTime(1));
    expect(toast().textContent).toBe('');
    elsewhere.remove();
  });

  it('closes on «Cerrar aviso»', () => {
    renderToast();
    act(() => setQuantity(rice, 1));
    fireEvent.click(screen.getByRole('button', { name: 'Cerrar aviso' }));
    expect(toast().textContent).toBe('');
  });
});
