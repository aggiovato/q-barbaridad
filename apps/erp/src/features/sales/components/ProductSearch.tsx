import { Search, X } from 'lucide-react';

export interface ProductSearchProps {
  value: string;
  onChange: (next: string) => void;
}

/** The counter's search: filters as it is typed, with a way to clear it in one tap. */
export function ProductSearch({ value, onChange }: ProductSearchProps) {
  return (
    <div className="flex h-12 items-center gap-2 rounded-control border-2 border-accent bg-surface pr-1 pl-3 has-[input:focus-visible]:focus-ring">
      <Search aria-hidden="true" className="size-5 shrink-0 text-accent-text" />
      <label htmlFor="sell-search" className="sr-only">
        Buscar producto
      </label>
      <input
        id="sell-search"
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="Buscar producto por nombre o código"
        autoComplete="off"
        spellCheck={false}
        enterKeyHint="search"
        className="h-full min-w-0 flex-1 bg-transparent text-body text-ink outline-none placeholder:text-ink-faint [&::-webkit-search-cancel-button]:hidden"
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange('')}
          aria-label="Borrar la búsqueda"
          className="grid size-10 shrink-0 place-items-center rounded-control text-ink-muted hover:bg-canvas hover:text-ink"
        >
          <X aria-hidden="true" className="size-5" />
        </button>
      )}
    </div>
  );
}
