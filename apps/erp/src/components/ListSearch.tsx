import { Search } from 'lucide-react';
import { SearchField, type SearchFieldProps } from '@qb/ui/components';
import { useSearchShortcut } from '../lib/use-search-shortcut';

export interface ListSearchProps extends Omit<
  SearchFieldProps,
  'before' | 'after' | 'ref' | 'onChange' | 'value'
> {
  value: string;
  onChange: (value: string) => void;
}

/**
 * A list screen's search, the same on every one (Vender, Productos): the shared `SearchField`
 * with its magnifier, a clear button, and «/» to reach it from anywhere on the screen.
 */
export function ListSearch({ value, onChange, className, ...field }: ListSearchProps) {
  const ref = useSearchShortcut();
  return (
    <SearchField
      ref={ref}
      aria-keyshortcuts="/"
      autoComplete="off"
      spellCheck={false}
      enterKeyHint="search"
      className={className ?? 'min-w-0 flex-1'}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      onClear={() => onChange('')}
      before={
        <Search aria-hidden="true" className="ml-3 size-5 shrink-0 self-center text-accent-text" />
      }
      {...field}
    />
  );
}
