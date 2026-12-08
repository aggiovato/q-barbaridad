import { useEffect, useState } from 'react';
import { Check, Copy, Share2 } from 'lucide-react';
import { buttonClass } from '@qb/ui/components';

export interface ShareNumberProps {
  number: string;
}

/**
 * Keeps the order number beyond memory: copy it, or share it (the system share sheet, or a
 * WhatsApp message to oneself where sharing is not available). No shop number is needed.
 */
export function ShareNumber({ number }: ShareNumberProps) {
  const [copied, setCopied] = useState(false);
  const text = `Mi pedido en Q’Barbaridad: número ${number}. Lo recojo en la tienda.`;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(number);
      setCopied(true);
    } catch {
      // Clipboard blocked: the number stays on screen to write down.
    }
  };

  const share = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title: 'Mi pedido', text });
      } catch {
        // The customer closed the share sheet.
      }
      return;
    }
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
  };

  // «Copiado» reverts after a moment; the timer goes with the page.
  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 2500);
    return () => clearTimeout(timer);
  }, [copied]);

  const button = buttonClass('chrome');

  return (
    <div className="mt-6 flex flex-wrap justify-center gap-3">
      <button type="button" onClick={copy} className={button}>
        {copied ? (
          <Check className="size-5" aria-hidden="true" />
        ) : (
          <Copy className="size-5" aria-hidden="true" />
        )}
        {copied ? 'Copiado' : 'Copiar número'}
      </button>
      <button type="button" onClick={share} className={button}>
        <Share2 className="size-5" aria-hidden="true" />
        Compartir
      </button>
      <p className="sr-only" aria-live="polite">
        {copied ? 'Número copiado' : ''}
      </p>
    </div>
  );
}
