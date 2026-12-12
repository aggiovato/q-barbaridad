// @vitest-environment happy-dom
import { StrictMode } from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRoutesStub } from 'react-router';
import { describe, expect, it, vi } from 'vitest';
import { ConfirmDialog } from './ConfirmDialog';
import { Dialog } from './Dialog';
import { ScreenBar } from './ScreenBar';

describe('ScreenBar', () => {
  it('heads a sub-screen with its title and a way back named after the parent', async () => {
    const Stub = createRoutesStub([
      {
        path: '/',
        Component: () => (
          <ScreenBar title="Ventas de hoy" back={{ to: '/vender', label: 'Vender' }} />
        ),
      },
    ]);
    render(<Stub />);
    expect(await screen.findByRole('heading', { level: 1, name: 'Ventas de hoy' })).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Volver a Vender' }).getAttribute('href')).toBe(
      '/vender',
    );
  });

  it('keeps the heading for screen readers when the screen leads with its search', async () => {
    const Stub = createRoutesStub([
      {
        path: '/',
        Component: () => <ScreenBar title="Productos" search={<input aria-label="Buscar" />} />,
      },
    ]);
    render(<Stub />);
    const heading = await screen.findByRole('heading', { level: 1, name: 'Productos' });
    expect(heading.className).toContain('sr-only');
  });
});

describe('ConfirmDialog', () => {
  it('focuses the way back, and confirms only when asked', async () => {
    const onConfirm = vi.fn();
    const onClose = vi.fn();
    render(
      <ConfirmDialog
        open
        title="¿Retirar este producto?"
        confirmLabel="Retirar"
        tone="danger"
        onConfirm={onConfirm}
        onClose={onClose}
      >
        <p>Sus ventas se conservan.</p>
      </ConfirmDialog>,
    );
    expect(document.activeElement?.textContent).toBe('Cancelar');
    await userEvent.click(screen.getByRole('button', { name: 'Retirar' }));
    expect(onConfirm).toHaveBeenCalledOnce();
    expect(onClose).toHaveBeenCalledOnce();
  });
});

describe('Dialog', () => {
  it('stays open when it is born open, even remounted as strict mode does', () => {
    const onClose = vi.fn();
    render(
      <StrictMode>
        <Dialog open title="Cobrar" onClose={onClose}>
          <p>Total</p>
        </Dialog>
      </StrictMode>,
    );
    expect(document.querySelector('dialog')?.open).toBe(true);
    expect(onClose).not.toHaveBeenCalled();
  });
});

describe('Notice', () => {
  it('closes after a while, but not while the pointer is on it', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const { Notice } = await import('./Notice');
    const { notify } = await import('../lib/notice');
    render(<Notice />);
    act(() => notify('Venta vaciada', () => undefined));
    const toast = await screen.findByText('Venta vaciada');
    const box = toast.parentElement as HTMLElement;
    fireEvent.pointerEnter(box);
    act(() => vi.advanceTimersByTime(7000));
    expect(screen.queryByText('Venta vaciada')).not.toBeNull();
    // Its time ran out meanwhile: it goes when the pointer leaves.
    fireEvent.pointerLeave(box);
    expect(screen.queryByText('Venta vaciada')).toBeNull();
    act(() => notify('Otro aviso'));
    act(() => vi.advanceTimersByTime(7000));
    expect(screen.queryByText('Otro aviso')).toBeNull();
    vi.useRealTimers();
  });
});
