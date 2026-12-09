// @vitest-environment happy-dom
import 'fake-indexeddb/auto';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { db, wipeLocalData, writeMeta } from '../../../db/database';
import { fakeApi, ME } from '../../../test/fake-api';
import { recordCommand } from '../../sync';
import { loadSession } from '../auth-store';
import { LoginScreen } from './LoginScreen';
import { SignOutButton } from './SignOutButton';

beforeEach(async () => {
  await wipeLocalData();
});
afterEach(() => {
  vi.unstubAllGlobals();
});

describe('LoginScreen', () => {
  it('says what went wrong and keeps the username', async () => {
    fakeApi(() => ({ status: 429, json: { code: 'too_many_attempts' } }));
    render(<LoginScreen />);
    await userEvent.type(screen.getByLabelText('Usuario'), 'dueno');
    await userEvent.type(screen.getByLabelText('Contraseña'), 'algo');
    await userEvent.click(screen.getByRole('button', { name: 'Entrar' }));
    expect((await screen.findByRole('alert')).textContent).toMatch(/Demasiados intentos/);
    expect((screen.getByLabelText('Usuario') as HTMLInputElement).value).toBe('dueno');
  });

  it('greets someone whose session expired, with their name fixed', () => {
    render(<LoginScreen expiredFor={{ username: 'dueno', displayName: 'Dueño' }} />);
    expect(screen.getByText(/Tu sesión caducó, Dueño/)).toBeTruthy();
    const username = screen.getByLabelText('Usuario') as HTMLInputElement;
    expect(username.value).toBe('dueno');
    expect(username.readOnly).toBe(true);
  });
});

describe('SignOutButton', () => {
  it('refuses while changes are unsent and says how many', async () => {
    await writeMeta('session', ME);
    await loadSession();
    await db.transaction('rw', db.outbox, () =>
      recordCommand('stock.waste', {
        productId: '019afb3c-0000-7000-8000-000000000100',
        qty: 1000,
        reason: 'Mojado',
      }),
    );
    render(<SignOutButton />);
    await userEvent.click(screen.getByRole('button', { name: 'Cerrar sesión' }));
    expect((await screen.findByRole('alert')).textContent).toMatch(/Hay 1 cambio sin enviar/);
    expect(await db.outbox.count()).toBe(1);
  });
});
