import type { ReactNode } from 'react';
import { Button } from '@qb/ui/components';
import { Dialog } from './Dialog';

export interface ConfirmDialogProps {
  open: boolean;
  title: string;
  /** What will happen, in a sentence or two. */
  children: ReactNode;
  /** The way back; it takes the focus, so Enter on opening never confirms by accident. */
  cancelLabel?: string;
  confirmLabel: string;
  /** `danger` for what cannot be taken back lightly (retire, void); `primary` otherwise. */
  tone?: 'primary' | 'danger';
  onConfirm: () => void;
  onClose: () => void;
}

/** A question before a consequential act: the safe answer focused, the act named. */
export function ConfirmDialog({
  open,
  title,
  children,
  cancelLabel = 'Cancelar',
  confirmLabel,
  tone = 'primary',
  onConfirm,
  onClose,
}: ConfirmDialogProps) {
  return (
    <Dialog open={open} onClose={onClose} title={title}>
      <div className="grid gap-4 p-5">
        <div className="grid gap-2">{children}</div>
        <div className="flex flex-wrap justify-end gap-2">
          <Button variant="outline" data-autofocus onClick={onClose}>
            {cancelLabel}
          </Button>
          <Button
            variant={tone}
            onClick={() => {
              onConfirm();
              onClose();
            }}
          >
            {confirmLabel}
          </Button>
        </div>
      </div>
    </Dialog>
  );
}
