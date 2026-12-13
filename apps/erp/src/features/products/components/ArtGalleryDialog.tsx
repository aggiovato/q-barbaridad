import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { Check } from 'lucide-react';
import { ART_GALLERY, cn, ProductArt, productArt, type ArtKey } from '@qb/ui/components';
import { Dialog } from '../../../components/Dialog';

export interface ArtGalleryDialogProps {
  open: boolean;
  onClose: () => void;
  /** The product's own illustration, if it has one. */
  value: string | null;
  /** The category's slug and name: its art stands in when the product has none of its own. */
  category: { slug: string; name: string } | undefined;
  onPick: (artKey: string | null) => void;
  /** Above the illustrations: the product's own photo, where it can have one. */
  photo?: ReactNode;
}

/** The tab to open on: the one holding the current illustration, else the category's. */
function startTab(value: string | null, categoryName: string | undefined) {
  const own = ART_GALLERY.findIndex(({ items }) => items.some(({ key }) => key === value));
  if (own >= 0) return own;
  const category = ART_GALLERY.findIndex(({ group }) => group === categoryName);
  return Math.max(category, 0);
}

/** One illustration to pick: its art on the mint well and its name, ticked when chosen. */
function ArtTile({
  art,
  name,
  chosen,
  onPick,
}: {
  art: ArtKey;
  name: string;
  chosen: boolean;
  onPick: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={chosen}
      onClick={onPick}
      className={cn(
        'relative grid w-full gap-1 rounded-card border-2 bg-surface p-2 text-center transition-colors focus-visible:focus-ring',
        chosen ? 'border-accent' : 'border-transparent hover:border-line-control',
      )}
    >
      <span className="grid aspect-square place-items-center rounded-control bg-well p-1.5">
        <ProductArt art={art} sizes="96px" shadow="edge" className="size-full" />
      </span>
      <span className="text-small leading-tight font-semibold text-ink-strong">{name}</span>
      {chosen && (
        <span className="absolute top-1 right-1 grid size-6 place-items-center rounded-full bg-accent text-on-accent">
          <Check aria-hidden="true" className="size-4" strokeWidth={3} />
        </span>
      )}
    </button>
  );
}

/**
 * The shared gallery as a picker: one tab per group (the store's categories) with each
 * illustration and its name. A tap picks one and closes. The first tile of every group is the
 * category's own art, for a product with none of its own. The store shows exactly these images.
 */
export function ArtGalleryDialog({
  open,
  onClose,
  value,
  category,
  onPick,
  photo,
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
      title={photo ? 'Imagen del producto' : 'Elegir ilustración'}
      className="sm:max-w-2xl"
    >
      <div className="flex min-h-0 flex-1 flex-col">
        {photo}
        <div
          role="tablist"
          aria-label="Grupos de ilustraciones"
          // The groups wrap onto a second line on narrow phones: all in sight, none behind a
          // sideways scroll.
          className="flex shrink-0 flex-wrap gap-1.5 border-b border-line px-3 py-2.5"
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
                'h-control rounded-full border px-3.5 font-semibold whitespace-nowrap transition-colors focus-visible:focus-ring',
                index === tab
                  ? 'border-accent bg-accent-soft text-accent-text'
                  : 'border-line-control text-ink-muted hover:text-ink-strong',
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
          className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-3"
        >
          <ul className="grid grid-cols-[repeat(auto-fill,minmax(6.5rem,1fr))] gap-2">
            <li>
              <ArtTile
                art={productArt(null, category?.slug)}
                name={category ? `La de «${category.name}»` : 'La de la categoría'}
                chosen={value === null}
                onPick={() => pick(null)}
              />
            </li>
            {current.items.map(({ key, name }) => (
              <li key={key}>
                <ArtTile art={key} name={name} chosen={key === value} onPick={() => pick(key)} />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Dialog>
  );
}
