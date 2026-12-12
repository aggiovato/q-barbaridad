// @vitest-environment happy-dom
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { ArtGalleryDialog } from './ArtGalleryDialog';

describe('ArtGalleryDialog', () => {
  it('opens on the tab of the current art, moves along the tabs with the arrows, and picks', async () => {
    const onPick = vi.fn();
    const onClose = vi.fn();
    render(
      <ArtGalleryDialog
        open
        value="soap"
        category={{ slug: 'aseo', name: 'Aseo' }}
        onPick={onPick}
        onClose={onClose}
      />,
    );
    const aseo = screen.getByRole('tab', { name: 'Aseo' });
    expect(aseo.getAttribute('aria-selected')).toBe('true');
    expect(screen.getByRole('button', { name: 'Jabón' }).getAttribute('aria-pressed')).toBe('true');

    aseo.focus();
    await userEvent.keyboard('{ArrowRight}');
    expect(screen.getByRole('tab', { name: 'Papelería' }).getAttribute('aria-selected')).toBe(
      'true',
    );
    await userEvent.click(screen.getByRole('button', { name: 'Libreta' }));
    expect(onPick).toHaveBeenCalledWith('notebook');
    expect(onClose).toHaveBeenCalled();
  });
});
