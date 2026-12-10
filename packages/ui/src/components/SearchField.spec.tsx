// @vitest-environment happy-dom
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it } from 'vitest';
import { SearchField } from './SearchField';

describe('SearchField', () => {
  it('offers to clear only while there is text, and puts the focus back (uncontrolled)', async () => {
    render(<SearchField id="q" label="Buscar productos" />);
    const field = screen.getByRole('searchbox', { name: 'Buscar productos' }) as HTMLInputElement;
    expect(screen.queryByRole('button', { name: 'Borrar la búsqueda' })).toBeNull();
    await userEvent.type(field, 'arroz');
    await userEvent.click(screen.getByRole('button', { name: 'Borrar la búsqueda' }));
    expect(field.value).toBe('');
    expect(document.activeElement).toBe(field);
    expect(screen.queryByRole('button', { name: 'Borrar la búsqueda' })).toBeNull();
  });

  it('lets a controlled field clear its own value', async () => {
    function Controlled() {
      const [value, setValue] = useState('café');
      return (
        <SearchField
          id="q"
          label="Buscar"
          value={value}
          onChange={(event) => setValue(event.target.value)}
          onClear={() => setValue('')}
        />
      );
    }
    render(<Controlled />);
    await userEvent.click(screen.getByRole('button', { name: 'Borrar la búsqueda' }));
    expect((screen.getByRole('searchbox') as HTMLInputElement).value).toBe('');
  });
});
