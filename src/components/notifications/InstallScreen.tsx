'use client';

import React, { useEffect } from 'react';
import { LogIn, Share, SquarePlus, Smartphone } from 'lucide-react';
import { ModalPortal } from '@/components/layout/ModalPortal';
import { trackEvent } from '@/lib/analytics';
import { useT } from '@/i18n';

/** Safari offers no install button, so the learner does it by hand. */
const HOME_SCREEN_STEPS = [
  { Icon: Share, key: 'share' },
  { Icon: SquarePlus, key: 'add' },
  { Icon: LogIn, key: 'open' },
] as const;

interface InstallScreenProps {
  /** Where it was opened from, for GA4. */
  source: 'first_sitting' | 'reminder_row';
  onLater: () => void;
}

/**
 * The iPhone/iPad home-screen steps (see `CONTEXT.md`: Installed App). It is
 * not a permission popup, so it never counts toward the limit of two.
 */
export const InstallScreen: React.FC<InstallScreenProps> = ({ source, onLater }) => {
  const t = useT();
  useEffect(() => {
    trackEvent('install_screen_shown', { source });
  }, [source]);

  return (
    <ModalPortal>
      <div className="fixed inset-0 z-50 bg-slate-950/35 backdrop-blur-md flex items-center justify-center p-4">
        <div className="w-full max-w-sm bg-white dark:bg-slate-800 rounded-[32px] p-6 shadow-clay-xl border-clay border-blue-200 dark:border-slate-700 space-y-4 text-center animate-scaleUp">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-amber-500 border-clay border-amber-300 flex items-center justify-center text-white shadow-clay">
            <Smartphone className="w-7 h-7" />
          </div>
          <h3 className="text-xl font-extrabold text-slate-900 dark:text-slate-100">
            {t.notifications.installTitle}
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
            {t.notifications.homeScreenBody}
          </p>
          <ol className="space-y-2 text-left">
            {HOME_SCREEN_STEPS.map(({ Icon, key }, index) => (
              <li
                key={key}
                className="flex items-center gap-3 rounded-2xl bg-slate-50 dark:bg-slate-900 p-3"
              >
                <span className="w-9 h-9 shrink-0 rounded-xl bg-blue-100 dark:bg-slate-700 text-blue-600 dark:text-blue-300 flex items-center justify-center">
                  <Icon className="w-5 h-5" aria-hidden="true" />
                </span>
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                  {index + 1}. {t.notifications.homeScreenSteps[key]}
                </span>
              </li>
            ))}
          </ol>
          <button
            onClick={() => {
              trackEvent('install_screen_later', { source });
              onLater();
            }}
            className="w-full py-3 text-sm font-semibold text-slate-500 dark:text-slate-400 hover:text-blue-600 transition-colors"
          >
            {t.notifications.later}
          </button>
        </div>
      </div>
    </ModalPortal>
  );
};
