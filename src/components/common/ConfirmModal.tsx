'use client';

import React, { useEffect } from 'react';
import { ModalPortal } from '@/components/layout/ModalPortal';
import { useT } from '@/i18n';

interface ConfirmModalProps {
  title: string;
  /** What will happen, in a line or two. */
  message: React.ReactNode;
  confirmLabel: string;
  cancelLabel?: string;
  /** Optional icon above the title. */
  icon?: React.ReactNode;
  onConfirm: () => void;
  onCancel: () => void;
}

/**
 * Asks before an action. A tap on the backdrop or Escape cancels; the confirm
 * button takes focus so Enter goes ahead.
 */
export const ConfirmModal: React.FC<ConfirmModalProps> = ({
  title,
  message,
  confirmLabel,
  cancelLabel,
  icon,
  onConfirm,
  onCancel,
}) => {
  const t = useT();
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancel();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onCancel]);

  return (
    <ModalPortal>
      <div
        className="fixed inset-0 z-[60] bg-slate-950/35 backdrop-blur-md flex items-center justify-center p-4"
        onClick={onCancel}
      >
        <div
          role="alertdialog"
          aria-modal="true"
          aria-labelledby="confirm-modal-title"
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-sm bg-white dark:bg-slate-800 rounded-[28px] p-6 shadow-clay-xl border-clay border-blue-200 dark:border-slate-700 space-y-4 animate-scaleUp text-center"
        >
          {icon && <div className="flex justify-center">{icon}</div>}
          <div className="space-y-1.5">
            <h3 id="confirm-modal-title" className="text-lg font-extrabold text-slate-900 dark:text-slate-100">
              {title}
            </h3>
            <div className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">{message}</div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={onCancel}
              className="py-3 rounded-button bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200 font-semibold text-sm border-2 border-slate-200 dark:border-slate-600 active:scale-[0.97] transition-all"
            >
              {cancelLabel ?? t.library.confirmCancel}
            </button>
            <button
              type="button"
              autoFocus
              onClick={onConfirm}
              className="py-3 rounded-button bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm border-clay border-blue-400 shadow-clay active:scale-[0.97] transition-all"
            >
              {confirmLabel}
            </button>
          </div>
        </div>
      </div>
    </ModalPortal>
  );
};
