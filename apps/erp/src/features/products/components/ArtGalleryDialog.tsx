import { useId, useRef, useState, type KeyboardEvent } from 'react';
import { Check } from 'lucide-react';
import { ART_GALLERY, Button, cn, ProductArt, productArt } from '@qb/ui/components';
import { Dialog } from '../../../components/Dialog';

export interface ArtGalleryDialogProps {
  open: boolean;
  onClose: () => void;
  /** The product's own illustration, if it has one. */
  value: string | null;
  /** The category's slug and name: its art stands in when the product has none of its own. */
  category: { slug: string; name: string } | undefined;
  onPick: (artKey: string | null) => void;
}

/** The tab to open on: the one holding the current illustration, else the category's. */
function startTab(value: string | null, categoryName: string | undefined) {
  const own = ART_GALLERY.findIndex(({ items }) => items.some(({ key }) => key === value));
  if (own >= 0) return own;
  const category = ART_GALLERY.findIndex(({ group }) => group === categoryName);
  return Math.max(category, 0);
}

/**
 * The shared gallery as a picker: one tab per group (the store's categories) with each
 * illustration and its name. A tap picks one and closes; «Usar la de la categoría» leaves the
 * product on its category's art. The store shows exactly these images.
 */
export function ArtGalleryDialog({
  open,
  onClose,
  value,
  category,
  onPick,
}: ArtGalleryDialogProps) {
  const id = useId();
  const [tab, setTab] = useState(() => startTab(value, category?.name));
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

  const pick = (artKey: string | null) => {
    onPick(artKey);
    onClose();
  };

  // Arrow keys move along the tabs and select as they go (the ARIA tabs pattern).
  const onTabKey = (event: KeyboardEvent) => {
    const last = ART_GALLERY.length - 1;
    const next =
      event.key === 'ArrowRight'
        ? (tab + 1) % ART_GALLERY.length
        : event.key === 'ArrowLeft'
          ? (tab - 1 + ART_GALLERY.length) % ART_GALLERY.length
          : event.key === 'Home'
            ? 0
            : event.key === 'End'
              ? last
              : undefined;
    if (next === undefined) return;
    event.preventDefault();
    setTab(next);
    tabs.current[next]?.focus();
  };

  const current = ART_GALLERY[tab] ?? ART_GALLERY[0];
  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Elegir ilustración"
      variant="sheet"
      className="sm:max-w-2xl"
    >
      <div className="flex min-h-0 flex-1 flex-col">
        <div
          role="tablist"
          aria-label="Grupos de ilustraciones"
          className="flex shrink-0 gap-1 overflow-x-auto overflow-y-hidden border-b border-line px-3 pt-2"
        >
          {ART_GALLERY.map(({ group }, index) => (
            <button
              key={group}
              ref={(node) => {
                tabs.current[index] = node;
              }}
              type="button"
              role="tab"
              id={`${id}-tab-${index}`}
              aria-selected={index === tab}
              aria-controls={`${id}-panel`}
              tabIndex={index === tab ? 0 : -1}
              onClick={() => setTab(index)}
              onKeyDown={onTabKey}
              className={cn(
                '-mb-px h-control shrink-0 border-b-2 px-3 font-semibold whitespace-nowrap focus-visible:focus-ring',
                index === tab
                  ? 'border-accent text-accent-text'
                  : 'border-transparent text-ink-muted hover:text-ink-strong',
              )}
            >
              {group}
            </button>
          ))}
        </div>

        <div
          role="tabpanel"
          id={`${id}-panel`}
          aria-labelledby={`${id}-tab-${tab}`}
          className="min-h-0 flex-1 overflow-y-auto p-3"
        >
          <ul className="grid grid-cols-[repeat(auto-fill,minmax(6.5rem,1fr))] gap-2">
            {current.items.map(({ key, name }) => {
              const chosen = key === value;
              return (
                <li key={key}>
                  <button
                    type="button"
                    aria-pressed={chosen}
                    onClick={() => pick(key)}
                    className={cn(
                      'relative grid w-full gap-1 rounded-card border-2 bg-surface p-2 text-center transition-colors focus-visible:focus-ring',
                      chosen ? 'border-accent' : 'border-transparent hover:border-line-control',
                    )}
                  >
                    <span className="grid aspect-square place-items-center rounded-control bg-well p-1.5">
                      <ProductArt art={key} sizes="96px" shadow="edge" className="size-full" />
                    </span>
                    <span className="text-small leading-tight font-semibold text-ink-strong">
                      {name}
                    </span>
                    {chosen && (
                      <span className="absolute top-1 right-1 grid size-6 place-items-center rounded-full bg-accent text-on-accent">
                        <Check aria-hidden="true" className="size-4" strokeWidth={3} />
                      </span>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        <footer className="flex shrink-0 flex-wrap items-center gap-3 border-t border-line px-5 py-3">
          <span className="grid size-11 shrink-0 place-items-center rounded-control bg-well p-1">
            <ProductArt
              art={productArt(null, category?.slug)}
              sizes="44px"
              shadow="edge"
              className="size-full"
            />
          </span>
          <p className="min-w-0 flex-1 basis-40 text-small text-ink-muted">
            Sin ilustración propia se muestra la de {category ? `«${category.name}»` : 'la tienda'}.
          </p>
          <Button variant="outline" aria-pressed={value === null} onClick={() => pick(null)}>
            Usar la de la categoría
          </Button>
        </footer>
      </div>
    </Dialog>
  );
}
