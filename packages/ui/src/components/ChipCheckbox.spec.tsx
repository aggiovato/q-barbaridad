// @vitest-environment happy-dom
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { ChipCheckbox } from './ChipCheckbox';
import { OfferTag } from './OfferTag';

describe('ChipCheckbox', () => {
  it('is a real checkbox, toggled by click and Space', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<ChipCheckbox label="Ofertas" name="ofertas" value="1" onChange={onChange} />);
    const box = screen.getByRole('checkbox', { name: 'Ofertas' }) as HTMLInputElement;
    await user.click(box);
    expect(box.checked).toBe(true);
    await user.keyboard(' ');
    expect(box.checked).toBe(false);
    expect(onChange).toHaveBeenCalledTimes(2);
  });
});

describe('OfferTag', () => {
  it('reads the discount in words and hides the drawn figure', () => {
    const { container } = render(<OfferTag percent={10} size="lg" />);
    expect(screen.getByText('10 % de descuento')).toBeTruthy();
    const drawn = screen.getByText('-10%').closest('[aria-hidden="true"]');
    expect(drawn).toBeTruthy();
    expect(container.textContent).toContain('Oferta');
  });
});
