'use client';

import React, { useEffect, useState } from 'react';
import { Bell, Check, Copy, ExternalLink, SquarePlus, X } from 'lucide-react';
import { trackEvent } from '@/lib/analytics';
import { copyText } from '@/lib/clipboard';
import type { ReminderRowKind } from '@/lib/notification-prompt';
import { useT } from '@/i18n';

interface ReminderRowProps {
  kind: ReminderRowKind;
  /** Safari or Chrome, for the "open in a browser" line. */
  browser: string;
  /** "install" opens the steps; "enable" must call the browser's prompt from this click. */
  onAction: (kind: 'install' | 'enable' | 'install_android') => void;
  onClose: (kind: ReminderRowKind) => void;
}

/**
 * Home's one line for a User who gets no push (see `CONTEXT.md`: Reminder Row).
 * It says one thing at a time; the caller picks which.
 */
export const ReminderRow: React.FC<ReminderRowProps> = ({ kind, browser, onAction, onClose }) => {
  const t = useT().home;
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    trackEvent('reminder_row_shown', { kind });
  }, [kind]);

  const handleAction = async () => {
    trackEvent('reminder_row_click', { kind });
    if (kind === 'open_browser') {
      const ok = await copyText(window.location.href);
      setCopied(ok);
      if (ok) window.setTimeout(() => setCopied(false), 2500);
      return;
    }
    onAction(kind);
  };

  const Icon =
    kind === 'open_browser'
      ? ExternalLink
      : kind === 'install' || kind === 'install_android'
        ? SquarePlus
        : Bell;
  const text =
    kind === 'open_browser'
      ? t.rowOpenBrowser(browser)
      : kind === 'install'
        ? t.rowInstall
        : kind === 'install_android'
          ? t.rowInstallAndroid
          : t.notifyRow;
  const action =
    kind === 'open_browser'
      ? copied
        ? t.rowCopied
        : t.rowCopyLink
      : kind === 'install'
        ? t.rowInstallAction
        : kind === 'install_android'
          ? t.rowInstallAndroidAction
          : t.notifyEnable;

  return (
    <div className="flex items-center gap-3 py-2 pl-4 pr-2 rounded-[24px] bg-white dark:bg-slate-800 border-clay border-blue-200 dark:border-slate-700 shadow-clay-sm">
      <Icon className="w-5 h-5 shrink-0 text-amber-500" />
      <span className="min-w-0 text-xs font-bold text-slate-600 dark:text-slate-300">{text}</span>
      <button
        type="button"
        onClick={() => void handleAction()}
        className="ml-auto shrink-0 px-3 py-2 rounded-button bg-blue-600 border-clay border-blue-400 text-white font-extrabold text-xs flex items-center gap-1 active:scale-95 transition-all"
      >
        {kind === 'open_browser' &&
          (copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />)}
        {action}
      </button>
      <button
        type="button"
        onClick={() => {
          trackEvent('reminder_row_close', { kind });
          onClose(kind);
        }}
        aria-label={t.notifyDismiss}
        className="shrink-0 p-2 rounded-full text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
};
