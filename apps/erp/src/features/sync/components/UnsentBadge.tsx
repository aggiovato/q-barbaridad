import { CloudUpload } from 'lucide-react';
import { Badge } from '@qb/ui/components';

/**
 * «Por enviar»: something recorded on this device that has not reached the server yet. The same
 * words as the sync status («2 por enviar»), on every list that marks it.
 */
export function UnsentBadge() {
  return (
    <Badge tone="accent">
      <CloudUpload aria-hidden="true" className="size-3.5" />
      Por enviar
    </Badge>
  );
}
