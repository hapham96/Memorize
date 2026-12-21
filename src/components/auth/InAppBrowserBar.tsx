'use client';

import React, { useEffect, useState } from 'react';
import { Check, Copy, ExternalLink } from 'lucide-react';
import { trackEvent } from '@/lib/analytics';
import { detectDevice, type DevicePlatform } from '@/lib/device';
import { getMessages, useT, type Locale } from '@/i18n';

/** Clipboard API where the web view allows it, the old `execCommand` where not. */
async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const field = document.createElement('textarea');
    field.value = text;
    field.setAttribute('readonly', '');
    field.style.position = 'fixed';
    field.style.opacity = '0';
    document.body.appendChild(field);
    field.select();
    try {
      return document.execCommand('copy');
    } catch {
      return false;
    } finally {
      document.body.removeChild(field);
    }
  }
}

// "Continue here" holds for the visit, across the landing page and the app.
const DISMISSED_KEY = 'in_app_bar_dismissed';

function wasDismissed(): boolean {
  try {
    return sessionStorage.getItem(DISMISSED_KEY) === '1';
  } catch {
    return false;
  }
}

/**
 * Shown on the first screens (the landing page and the app's sign-up screen) when the app was opened inside another app's
 * browser (see `CONTEXT.md`: In-App Browser), where push and install cannot
 * work. It never blocks: "Continue here" just closes it.
 */
export const InAppBrowserBar: React.FC<{ locale?: Locale }> = ({ locale }) => {
  // The landing page is Vietnamese only and has no language switch, so it fixes
  // the language; the app screen follows the learner's.
  const followed = useT();
  const t = (locale ? getMessages(locale) : followed).onboarding.inAppBar;
  const [platform, setPlatform] = useState<DevicePlatform | null>(null);
  const [dismissed, setDismissed] = useState(false);
  const [copied, setCopied] = useState(false);

  // The browser is only readable after hydration.
  useEffect(() => {
    const info = detectDevice();
    if (!info.inAppBrowser || wasDismissed()) return;
    setPlatform(info.platform);
    trackEvent('in_app_bar_shown', { platform: info.platform });
  }, []);

  if (platform === null || dismissed) return null;

  const browser = platform === 'ios' ? 'Safari' : 'Chrome';

  const handleCopy = async () => {
    trackEvent('in_app_bar_copy', { platform });
    const ok = await copyText(window.location.href);
    setCopied(ok);
    if (ok) window.setTimeout(() => setCopied(false), 2500);
  };

  const handleContinue = () => {
    trackEvent('in_app_bar_continue', { platform });
    try {
      sessionStorage.setItem(DISMISSED_KEY, '1');
    } catch {
      // Private mode: the bar just comes back on the next screen.
    }
    setDismissed(true);
  };

  return (
    <div
      role="region"
      aria-label={t.title(browser)}
      className="mt-3 rounded-2xl border border-amber-300 dark:border-amber-500/40 bg-amber-50 dark:bg-amber-500/10 p-4 text-left"
    >
      <div className="flex items-start gap-3">
        <ExternalLink className="w-5 h-5 mt-0.5 shrink-0 text-amber-600 dark:text-amber-400" />
        <div className="min-w-0">
          <p className="font-bold text-sm text-slate-900 dark:text-slate-100">{t.title(browser)}</p>
          <p className="mt-1 text-xs leading-relaxed text-slate-700 dark:text-slate-300">{t.why}</p>
          <p className="mt-2 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
            {t.how(browser)}
          </p>
        </div>
      </div>
      <div className="mt-3 flex items-center gap-2">
        <button
          type="button"
          onClick={handleCopy}
          className="flex-1 py-2.5 rounded-button bg-amber-500 hover:bg-amber-600 text-white font-semibold text-sm flex items-center justify-center gap-1.5 transition-all active:scale-[0.97]"
        >
          {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
          <span>{copied ? t.copied : t.copyLink}</span>
        </button>
        <button
          type="button"
          onClick={handleContinue}
          className="px-3 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-300 hover:underline"
        >
          {t.continueHere}
        </button>
      </div>
    </div>
  );
};
