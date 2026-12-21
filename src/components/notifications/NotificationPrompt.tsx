'use client';

import React, { useEffect } from 'react';
import { Bell } from 'lucide-react';
import { ModalPortal } from '@/components/layout/ModalPortal';
import { trackEvent } from '@/lib/analytics';
import { useT } from '@/i18n';

interface NotificationPromptProps {
  /** Asked in the middle of the first sitting, about the words just studied. */
  midSitting?: boolean;
  /** Must call the browser's prompt from this click. */
  onAccept: () => void;
  onLater: () => void;
}

/**
 * Asked in the app first: a "no" on the browser's own prompt is final, so that
 * prompt only appears once the learner has said yes here.
 */
export const NotificationPrompt: React.FC<NotificationPromptProps> = ({
  midSitting = false,
  onAccept,
  onLater,
}) => {
  const t = useT();
  // Counted when it is actually on screen, not when a run queued it.
  useEffect(() => {
    trackEvent('notification_prompt_shown', {
      variant: 'permission',
      moment: midSitting ? 'mid_sitting' : 'after_sitting',
    });
  }, [midSitting]);

  return (
    <ModalPortal>
      <div className="fixed inset-0 z-50 bg-slate-950/35 backdrop-blur-md flex items-center justify-center p-4">
        <div className="w-full max-w-sm bg-white dark:bg-slate-800 rounded-[32px] p-6 shadow-clay-xl border-clay border-blue-200 dark:border-slate-700 space-y-4 text-center animate-scaleUp">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-amber-500 border-clay border-amber-300 flex items-center justify-center text-white shadow-clay">
            <Bell className="w-7 h-7" />
          </div>
          <h3 className="text-xl font-extrabold text-slate-900 dark:text-slate-100">
            {midSitting ? t.notifications.midSittingTitle : t.notifications.title}
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
            {midSitting ? t.notifications.midSittingBody : t.notifications.permissionBody}
          </p>
          <div className="space-y-2">
              <button
                onClick={onAccept}
                className="w-full py-3.5 rounded-button bg-blue-600 hover:bg-blue-700 border-clay border-blue-400 text-white font-semibold text-sm shadow-clay active:scale-[0.97] transition-all"
              >
                {t.notifications.enable}
              </button>
              <button
                onClick={onLater}
                className="w-full py-2 text-xs font-semibold text-slate-500 dark:text-slate-400 hover:text-blue-600 transition-colors"
              >
                {t.notifications.later}
              </button>
          </div>
        </div>
      </div>
    </ModalPortal>
  );
};
