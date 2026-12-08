// @vitest-environment happy-dom
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Stepper } from './Stepper';

describe('Stepper', () => {
  it('names each button after the product and announces the count', () => {
    render(<Stepper value={2} onChange={() => {}} label="Arroz" />);
    expect(screen.getByRole('button', { name: 'Quitar uno de Arroz' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Añadir uno de Arroz' })).toBeTruthy();
    expect(screen.getByRole('status', { name: '2 de Arroz' })).toBeTruthy();
  });

  it('says the last minus takes the product out of the basket', () => {
    render(<Stepper value={1} onChange={() => {}} label="Arroz" />);
    expect(screen.getByRole('button', { name: 'Quitar Arroz de la cesta' })).toBeTruthy();
  });

  it('steps by one, by mouse and keyboard', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Stepper value={2} onChange={onChange} label="Arroz" />);
    await user.click(screen.getByRole('button', { name: 'Añadir uno de Arroz' }));
    expect(onChange).toHaveBeenLastCalledWith(3);
    screen.getByRole('button', { name: 'Quitar uno de Arroz' }).focus();
    await user.keyboard('{Enter}');
    expect(onChange).toHaveBeenLastCalledWith(1);
  });

  it('stops at the maximum', () => {
    render(<Stepper value={3} max={3} onChange={() => {}} label="Café" />);
    const plus = screen.getByRole('button', { name: 'Añadir uno de Café' }) as HTMLButtonElement;
    expect(plus.disabled).toBe(true);
  });
});
