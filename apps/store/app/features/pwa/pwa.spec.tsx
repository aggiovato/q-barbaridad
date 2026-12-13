// @vitest-environment happy-dom
import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { InstallApp } from './components/InstallApp';
import { OfflineNotice } from './components/OfflineNotice';

afterEach(() => vi.restoreAllMocks());

describe('OfflineNotice', () => {
  it('says nothing online, and offline says when the prices on screen are from', () => {
    const online = vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(true);
    render(<OfflineNotice savedAt={Date.UTC(2026, 11, 13, 12, 0)} />);
    expect(screen.queryByRole('status')).toBeNull();

    online.mockReturnValue(false);
    act(() => void window.dispatchEvent(new Event('offline')));
    expect(screen.getByRole('status').textContent).toMatch(/^Sin conexión\. .*precios del 13 dic/);
  });
});

describe('InstallApp', () => {
  it('offers the browser’s install where there is one, and goes once accepted', async () => {
    render(<InstallApp />);
    expect(screen.queryByRole('button')).toBeNull();
    const prompt = vi.fn(async () => {});
    const offer = Object.assign(new Event('beforeinstallprompt', { cancelable: true }), {
      prompt,
      userChoice: Promise.resolve({ outcome: 'accepted' as const }),
    });
    act(() => void window.dispatchEvent(offer));
    expect(offer.defaultPrevented).toBe(true);
    await userEvent.click(screen.getByRole('button', { name: 'Instalar la app' }));
    expect(prompt).toHaveBeenCalled();
    expect(screen.queryByRole('button')).toBeNull();
  });

  it('says how on an iPhone, where only «Añadir a pantalla de inicio» installs', () => {
    vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue(
      'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0)',
    );
    render(<InstallApp />);
    expect(screen.getByText(/Añadir a pantalla de inicio/)).toBeTruthy();
  });
});
