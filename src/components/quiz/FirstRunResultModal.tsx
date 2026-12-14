'use client';

import React from 'react';
import { ArrowRight, CalendarClock } from 'lucide-react';
import { ModalPortal } from '@/components/layout/ModalPortal';
import { Mascot } from '@/components/mascot/Mascot';
import { describeDueDay } from '@/lib/dueDay';
import { useT } from '@/i18n';

export interface FirstRunResult {
  remembered: number;
  unsure: number;
  forgot: number;
  /** "ngày mai", "hôm nay", or a date; null when no schedule came back. */
  nextReview: string | null;
}

/** The soonest of the run's next review dates: "hôm nay", "ngày mai" or `dd/mm`. */
export function describeNextReview(dates: string[]): string | null {
  const soonest = dates
    .filter((date) => !Number.isNaN(Date.parse(date)))
    .sort((a, b) => Date.parse(a) - Date.parse(b))[0];
  return describeDueDay(soonest);
}

interface FirstRunResultModalProps {
  result: FirstRunResult;
  onClose: () => void;
}

/** `key` is both the tally field and the rating's label key in `t.quiz.ratings`. */
const TILES: { key: keyof Omit<FirstRunResult, 'nextReview'>; className: string }[] = [
  { key: 'remembered', className: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300' },
  { key: 'unsure', className: 'bg-amber-500/10 text-amber-700 dark:text-amber-300' },
  { key: 'forgot', className: 'bg-red-500/10 text-red-700 dark:text-red-300' },
];

/**
 * Shown once, after a new account's first finished run: what was just learnt,
 * and when it comes back. This is where spaced repetition is explained — by the
 * learner's own words, not in a tour before they have seen a card.
 */
export const FirstRunResultModal: React.FC<FirstRunResultModalProps> = ({ result, onClose }) => {
  const t = useT();
  const total = result.remembered + result.unsure + result.forgot;

  return (
    <ModalPortal>
      <div className="fixed inset-0 z-50 bg-slate-950/35 backdrop-blur-md flex items-center justify-center p-4">
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="first-run-title"
          className="w-full max-w-md bg-white dark:bg-slate-800 rounded-[32px] p-6 shadow-clay-xl border-clay border-blue-200 dark:border-slate-700 space-y-5 animate-scaleUp max-h-[90dvh] overflow-y-auto overscroll-contain"
        >
          <div className="text-center space-y-2">
            <Mascot mood="cheer" size={72} className="mx-auto" />
            <h3 id="first-run-title" className="text-xl font-extrabold text-slate-900 dark:text-slate-100">
              {t.quiz.firstRun.title(total)}
            </h3>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {TILES.map((tile) => (
              <div key={tile.key} className={`rounded-2xl p-3 text-center ${tile.className}`}>
                <span className="block text-2xl font-black">{result[tile.key]}</span>
                <span className="block text-[11px] font-bold">{t.quiz.ratings[tile.key]}</span>
              </div>
            ))}
          </div>

          <div className="rounded-2xl bg-blue-50 dark:bg-blue-950/40 p-4 space-y-2">
            <p className="flex items-center gap-2 text-sm font-extrabold text-slate-900 dark:text-slate-100">
              <CalendarClock className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              {result.nextReview ? t.quiz.firstRun.nextReview(result.nextReview) : t.quiz.firstRun.scheduled}
            </p>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              {t.quiz.firstRun.explain}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-full py-3.5 rounded-button bg-blue-600 hover:bg-blue-700 border-clay border-blue-400 active:scale-[0.97] text-white font-semibold text-sm shadow-clay flex items-center justify-center gap-2 transition-all"
          >
            <span>{t.quiz.firstRun.continue}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </ModalPortal>
  );
};
