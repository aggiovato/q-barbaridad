// @vitest-environment happy-dom
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { Select } from './Select';

const OPTIONS = [
  { value: 'relevancia', label: 'Recomendados' },
  { value: 'precio-asc', label: 'Precio: menor a mayor' },
  { value: 'precio-desc', label: 'Precio: mayor a menor' },
];

function Sorter({ onChange = () => {} }: { onChange?: (value: string) => void }) {
  const [value, setValue] = useState('relevancia');
  return (
    <form aria-label="orden">
      <Select
        name="orden"
        label="Ordenar"
        options={OPTIONS}
        value={value}
        onChange={(next) => {
          setValue(next);
          onChange(next);
        }}
      />
    </form>
  );
}

const combobox = () => screen.getByRole('combobox');
const hidden = () =>
  screen.getByRole('form', { name: 'orden' }).querySelector<HTMLInputElement>('input[name=orden]');

describe('Select', () => {
  it('is a combobox named by its label and current value, posting through a hidden input', () => {
    render(<Sorter />);
    expect(combobox().getAttribute('aria-expanded')).toBe('false');
    expect(combobox().textContent).toContain('Recomendados');
    expect(hidden()?.value).toBe('relevancia');
  });

  it('opens with the keyboard, moves, and picks with Enter', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Sorter onChange={onChange} />);
    combobox().focus();
    await user.keyboard('{ArrowDown}');
    expect(combobox().getAttribute('aria-expanded')).toBe('true');
    await user.keyboard('{End}');
    const active = combobox().getAttribute('aria-activedescendant');
    expect(active && document.getElementById(active)?.textContent).toBe('Precio: mayor a menor');
    await user.keyboard('{Enter}');
    expect(onChange).toHaveBeenCalledWith('precio-desc');
    expect(combobox().getAttribute('aria-expanded')).toBe('false');
    expect(hidden()?.value).toBe('precio-desc');
    expect(document.activeElement).toBe(combobox());
  });

  it('closes with Escape without changing the value', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Sorter onChange={onChange} />);
    combobox().focus();
    await user.keyboard('{ArrowDown}{ArrowDown}{Escape}');
    expect(combobox().getAttribute('aria-expanded')).toBe('false');
    expect(onChange).not.toHaveBeenCalled();
  });

  it('jumps to an option by typing, even closed', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Sorter onChange={onChange} />);
    combobox().focus();
    await user.keyboard('p');
    expect(onChange).toHaveBeenCalledWith('precio-asc');
  });

  it('picks an option with the mouse and marks it selected', async () => {
    const user = userEvent.setup();
    render(<Sorter />);
    await user.click(combobox());
    await user.click(screen.getByRole('option', { name: 'Precio: menor a mayor' }));
    await user.click(combobox());
    const selected = screen.getByRole('option', { selected: true });
    expect(selected.textContent).toBe('Precio: menor a mayor');
  });
});
