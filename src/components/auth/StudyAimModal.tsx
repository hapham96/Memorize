'use client';

import React, { useState } from 'react';
import { ArrowRight, GraduationCap } from 'lucide-react';
import { CEFRLevel } from '@/types';
import { LEVEL_BANDS, STUDY_AIMS, StudyAim } from '@/data/studyAims';
import { ModalPortal } from '@/components/layout/ModalPortal';
import { useT } from '@/i18n';

interface StudyAimModalProps {
  onConfirm: (aim: StudyAim, level: CEFRLevel) => void;
  /** Leaves both unanswered; they can be set later in Settings. */
  onSkip: () => void;
}

const choice = (selected: boolean) =>
  `rounded-2xl border-clay p-3 text-center transition-all ${
    selected
      ? 'bg-blue-600 border-blue-400 text-white shadow-clay-sm'
      : 'bg-slate-50 dark:bg-slate-900 border-blue-200 dark:border-slate-700 text-slate-800 dark:text-slate-200'
  }`;

/**
 * What the learner studies for and their level. No close button: the two ways out
 * are answering or "Để sau", so a tap outside never dismisses it.
 */
export const StudyAimModal: React.FC<StudyAimModalProps> = ({
  onConfirm,
  onSkip,
}) => {
  const t = useT();
  const [aim, setAim] = useState<StudyAim | null>(null);
  const [level, setLevel] = useState<CEFRLevel | null>(null);

  return (
    <ModalPortal>
      <div className="fixed inset-0 z-50 bg-slate-950/35 backdrop-blur-md flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-white dark:bg-slate-800 rounded-[32px] p-6 shadow-clay-xl border-clay border-blue-200 dark:border-slate-700 space-y-5 animate-scaleUp max-h-[90dvh] overflow-y-auto overscroll-contain">
          <div className="text-center space-y-2">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-blue-600 border-clay border-blue-400 flex items-center justify-center text-white shadow-clay-glow">
              <GraduationCap className="w-7 h-7" />
            </div>
            <h3 className="text-xl font-extrabold text-slate-900 dark:text-slate-100">
              {t.onboarding.studyAim.title}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {t.onboarding.studyAim.subtitle}
            </p>
          </div>

          <div role="radiogroup" aria-label={t.onboarding.studyAim.aimGroupLabel} className="grid grid-cols-3 gap-2">
            {STUDY_AIMS.map((option) => (
              <button
                key={option.id}
                type="button"
                role="radio"
                aria-checked={aim === option.id}
                onClick={() => setAim(option.id)}
                className={choice(aim === option.id)}
              >
                <span className="block text-2xl" aria-hidden>
                  {option.emoji}
                </span>
                <span className="block text-sm font-extrabold">{t.data.studyAims[option.id].label}</span>
                <span className="block text-[10px] opacity-70 leading-snug">{t.data.studyAims[option.id].hint}</span>
              </button>
            ))}
          </div>

          <div className="space-y-2">
            <p className="text-xs font-bold text-slate-500 dark:text-slate-400 text-center">
              {t.onboarding.studyAim.level}
            </p>
            <div role="radiogroup" aria-label={t.onboarding.studyAim.level} className="grid grid-cols-3 gap-2">
              {LEVEL_BANDS.map((band) => (
                <button
                  key={band.value}
                  type="button"
                  role="radio"
                  aria-checked={level === band.value}
                  onClick={() => setLevel(band.value)}
                  className={choice(level === band.value)}
                >
                  <span className="block text-sm font-extrabold">{t.data.levelBands[band.value].label}</span>
                  <span className="block text-[10px] opacity-70">{t.data.levelBands[band.value].hint}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <button
              type="button"
              onClick={() => aim && level && onConfirm(aim, level)}
              disabled={!aim || !level}
              className="w-full py-3.5 rounded-button bg-blue-600 hover:bg-blue-700 border-clay border-blue-400 active:scale-[0.97] disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100 text-white font-semibold text-sm shadow-clay flex items-center justify-center gap-2 transition-all"
            >
              <span>{t.onboarding.studyAim.continue}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onSkip}
              className="w-full py-2 text-xs font-semibold text-slate-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
            >
              {t.onboarding.studyAim.later}
            </button>
          </div>
        </div>
      </div>
    </ModalPortal>
  );
};
