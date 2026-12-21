'use client';

import { useCallback, useEffect, useState } from 'react';
import { trackEvent } from '@/lib/analytics';

/** Chrome's install event; not in the DOM typings. */
interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

/**
 * Chrome on Android offers its own install box, but only through an event that
 * fires once, early. Mount this where it is always alive. A browser that never
 * fires the event (Safari, Firefox, an app already installed) gets `canInstall`
 * false, so nothing is shown.
 */
export function useInstallPrompt() {
  const [event, setEvent] = useState<BeforeInstallPromptEvent | null>(null);

  useEffect(() => {
    const onBefore = (e: Event) => {
      e.preventDefault();
      setEvent(e as BeforeInstallPromptEvent);
    };
    const onInstalled = () => {
      trackEvent('app_installed');
      setEvent(null);
    };
    window.addEventListener('beforeinstallprompt', onBefore);
    window.addEventListener('appinstalled', onInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onBefore);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  /** Must be called from a click. The event can be used once. */
  const install = useCallback(
    async (source: 'reminder_row' | 'settings') => {
      if (!event) return;
      await event.prompt();
      const { outcome } = await event.userChoice;
      trackEvent('app_install_prompt', { source, outcome });
      setEvent(null);
    },
    [event],
  );

  return { canInstall: event !== null, install };
}
