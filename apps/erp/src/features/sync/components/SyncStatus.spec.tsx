// @vitest-environment happy-dom
import 'fake-indexeddb/auto';
import { act, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { db, wipeLocalData } from '../../../db/database';
import { recordCommand } from '../outbox';
import { setSyncState } from '../sync-store';
import { SyncPhase } from '../sync.types';
import { SyncStatus } from './SyncStatus';

beforeEach(async () => {
  await wipeLocalData();
  setSyncState({ phase: SyncPhase.Idle, lastSyncAt: undefined });
});

describe('SyncStatus', () => {
  it('announces the phase and what waits to be sent', async () => {
    render(<SyncStatus variant="full" />);
    expect(screen.getByRole('status').textContent).toBe('Sin sincronizar');
    act(() => setSyncState({ phase: SyncPhase.Offline }));
    await db.transaction('rw', db.outbox, () =>
      recordCommand('stock.waste', {
        productId: '019afb3c-0000-7000-8000-000000000100',
        qty: 1000,
        reason: 'Mojado',
      }),
    );
    expect(await screen.findByText(/1 cambio por enviar/)).toBeTruthy();
    expect(screen.getByRole('status').textContent).toMatch(/^Sin conexión/);
  });

  it('says when it last synced', () => {
    setSyncState({ phase: SyncPhase.Idle, lastSyncAt: new Date().setHours(10, 42) });
    render(<SyncStatus variant="full" />);
    expect(screen.getByRole('status').textContent).toBe('Al día · a las 10:42');
  });
});
