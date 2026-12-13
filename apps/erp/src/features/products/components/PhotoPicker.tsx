import { useState, type ChangeEvent } from 'react';
import { Camera } from 'lucide-react';
import { Button, buttonClass, cn } from '@qb/ui/components';
import type { PhotoSource } from '../hooks/use-photos';
import { photoSizes, type PhotoSizes } from '../photo';

export interface PhotoPickerProps {
  /** The photo the product shows now, if any. */
  photo: PhotoSource | undefined;
  /** A new photo, made small on this device; null takes it away. */
  onChange: (sizes: PhotoSizes | null) => void;
}

/**
 * The product's own photo: «Hacer o subir una foto» opens the camera on a phone (or the files),
 * the photo is made small here, and «Quitar la foto» goes back to the illustration. Saved with
 * the rest of the form; sent on the next sync.
 */
export function PhotoPicker({ photo, onChange }: PhotoPickerProps) {
  const [state, setState] = useState<'idle' | 'busy' | 'failed'>('idle');

  const pick = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    // The same file chosen twice must still fire a change.
    event.target.value = '';
    if (!file) return;
    setState('busy');
    try {
      onChange(await photoSizes(file));
      setState('idle');
    } catch (error) {
      console.warn('Photo not readable', error);
      setState('failed');
    }
  };

  return (
    <div className="grid gap-2 border-b border-line px-4 py-3">
      <div className="flex flex-wrap items-center gap-3">
        {photo && (
          <img
            src={photo.src}
            srcSet={photo.srcSet}
            sizes="56px"
            alt="La foto actual"
            crossOrigin="anonymous"
            className="size-14 shrink-0 rounded-control object-cover"
          />
        )}
        <label
          className={cn(
            buttonClass(photo ? 'outline' : 'primary'),
            'cursor-pointer has-[input:focus-visible]:focus-ring',
            state === 'busy' && 'pointer-events-none opacity-60',
          )}
        >
          <Camera aria-hidden="true" className="size-4" />
          {state === 'busy'
            ? 'Preparando la foto…'
            : photo
              ? 'Cambiar la foto'
              : 'Hacer o subir una foto'}
          <input
            type="file"
            accept="image/*"
            className="sr-only"
            disabled={state === 'busy'}
            onChange={(event) => void pick(event)}
          />
        </label>
        {photo && (
          <Button variant="ghost" onClick={() => onChange(null)}>
            Quitar la foto
          </Button>
        )}
      </div>
      <p
        role="status"
        className={cn(
          'text-small',
          state === 'failed' ? 'font-semibold text-danger' : 'text-ink-muted',
        )}
      >
        {state === 'failed'
          ? 'No pudimos leer esa foto. Prueba con otra, en JPG o PNG.'
          : photo
            ? 'Se ve la foto. La ilustración queda por si la quitas.'
            : 'Sin foto se ve la ilustración que elijas abajo.'}
      </p>
    </div>
  );
}
