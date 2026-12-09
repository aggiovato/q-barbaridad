import { ProductArt, cn, type ArtKey } from '@qb/ui/components';

export interface LineArtProps {
  art: ArtKey;
  className?: string;
}

/** A basket line's small packshot on its well (the side panel, reserving, the order page). */
export function LineArt({ art, className }: LineArtProps) {
  return (
    <span
      className={cn(
        'grid size-12 shrink-0 place-items-center rounded-[0.625rem] bg-well',
        className,
      )}
    >
      <ProductArt art={art} sizes="40px" shadow="edge" className="size-10" />
    </span>
  );
}
