import { useEffect, useState, useSyncExternalStore } from 'react';

/** The browser's install offer (Chrome, Edge, Samsung Internet), kept until it is used. */
interface InstallPrompt extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

const standalone = () =>
  window.matchMedia('(display-mode: standalone)').matches ||
  // iOS Safari's own flag for a page opened from the home screen.
  ('standalone' in navigator && navigator.standalone === true);

const noChange = () => () => {};

/**
 * How the store can be installed here: `prompt` where the browser offers it (Android), `ios`
 * where only «Añadir a pantalla de inicio» does, `none` once installed or elsewhere (and on the
 * server, which cannot know).
 */
export function useInstall() {
  const [offer, setOffer] = useState<InstallPrompt>();
  const [installed, setInstalled] = useState(false);
  const iosToAdd = useSyncExternalStore(
    noChange,
    () => /iPhone|iPad|iPod/.test(navigator.userAgent) && !standalone(),
    () => false,
  );

  useEffect(() => {
    const onOffer = (event: Event) => {
      event.preventDefault();
      setOffer(event as InstallPrompt);
    };
    const onInstalled = () => setInstalled(true);
    window.addEventListener('beforeinstallprompt', onOffer);
    window.addEventListener('appinstalled', onInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onOffer);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  const install = async () => {
    if (!offer) return;
    await offer.prompt();
    const { outcome } = await offer.userChoice;
    setOffer(undefined);
    if (outcome === 'accepted') setInstalled(true);
  };

  const way = installed ? 'none' : offer ? 'prompt' : iosToAdd ? 'ios' : 'none';
  return { way, install } as const;
}
