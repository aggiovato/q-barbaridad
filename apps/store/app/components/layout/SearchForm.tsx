import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { Search } from 'lucide-react';
import { Form, useSearchParams } from 'react-router';
import { SearchField, Select } from '@qb/ui/components';
import { useShopNav } from '../../features/catalog';

/** The width from which the scope select shows (Tailwind's `md`). */
const WIDE = '(min-width: 768px)';

function subscribeWide(listener: () => void) {
  const query = matchMedia(WIDE);
  query.addEventListener('change', listener);
  return () => query.removeEventListener('change', listener);
}

/**
 * Search with a category scope, submitted as a GET to the catalog so results have a shareable
 * URL and work before JavaScript loads. «/» focuses the field from anywhere on the page. Each part
 * shows its own focus: the frame rings for the field, the scope and the button ring inside.
 *
 * The scope follows the URL until the customer picks one, and is sent only where it is on screen:
 * on phones the select is hidden, so its fieldset is disabled and a search covers the catalog.
 * The field itself (frame, focus ring, clear button) is `@qb/ui`'s `SearchField`.
 * The field shows the URL's query, also after Back or a link to another search.
 */
export function SearchForm() {
  const nav = useShopNav();
  const scopes = [
    { value: '', label: 'Todo' },
    ...nav.categories.map((category) => ({ value: category.slug, label: category.name })),
  ];
  const [params] = useSearchParams();
  const urlScope = params.get('categoria') ?? '';
  const q = params.get('q') ?? '';
  // The customer's pick, kept only while the URL's scope is the one it was made on.
  const [picked, setPicked] = useState<{ on: string; value: string } | null>(null);
  const scope = picked?.on === urlScope ? picked.value : urlScope;
  const wide = useSyncExternalStore(
    subscribeWide,
    () => matchMedia(WIDE).matches,
    () => false,
  );
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement;
      const typing = target.closest('input, textarea, select, [contenteditable="true"]');
      if (event.key === '/' && !typing && !event.ctrlKey && !event.metaKey) {
        event.preventDefault();
        inputRef.current?.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  return (
    <Form method="get" action="/catalogo" role="search" className="flex min-w-0 flex-1">
      <SearchField
        // Remounts with the URL's query, so the field never shows a search that is not the page's.
        key={q}
        ref={inputRef}
        id="search-q"
        name="q"
        label="Buscar productos"
        defaultValue={q}
        placeholder="Buscar arroz, detergente, libretas…"
        aria-keyshortcuts="/"
        className="flex-1"
        before={
          <>
            <fieldset disabled={!wide} className="contents">
              <Select
                name="categoria"
                label="Buscar en"
                hideLabel
                prefix="En:"
                options={scopes}
                value={scope}
                onChange={(value) => setPicked({ on: urlScope, value })}
                variant="bare"
                className="hidden w-44 shrink-0 md:block [&>button]:rounded-l-[0.625rem]"
              />
            </fieldset>
            <span
              aria-hidden="true"
              className="hidden w-px shrink-0 self-stretch bg-line md:block"
            />
          </>
        }
        after={
          <button
            type="submit"
            className="grid w-14 shrink-0 place-items-center rounded-r-[0.625rem] bg-accent text-on-accent hover:bg-accent-hover focus-visible:shadow-none focus-visible:outline-2 focus-visible:outline-offset-[-6px] focus-visible:outline-on-accent"
            aria-label="Buscar"
          >
            <Search className="size-5" aria-hidden="true" />
          </button>
        }
      />
    </Form>
  );
}
