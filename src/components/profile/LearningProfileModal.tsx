'use client';

import React, { useState } from 'react';
import { X } from 'lucide-react';
import { CEFRLevel } from '@/types';
import { DAILY_GOALS, LEVEL_BANDS, STUDY_AIMS, StudyAim } from '@/data/studyAims';
import { ModalPortal } from '@/components/layout/ModalPortal';
import { useT } from '@/i18n';

export interface LearningProfile {
  studyAim: StudyAim | null;
  cefrLevel: CEFRLevel | null;
  dailyGoal: number;
}

interface LearningProfileModalProps {
  initial: LearningProfile;
  onSave: (profile: LearningProfile) => void;
  onClose: () => void;
}

const choice = (selected: boolean) =>
  `py-2.5 px-1 rounded-button text-xs font-bold border transition-all ${
    selected
      ? 'bg-blue-600 text-white border-blue-600 shadow-clay-sm'
      : 'bg-slate-100 dark:bg-slate-700 border-slate-200 dark:border-slate-600 text-slate-700 dark:text-slate-200'
  }`;

/** The band a stored CEFR level falls in, for pre-selecting it. */
function bandOf(level: CEFRLevel | null): CEFRLevel | null {
  if (!level) return null;
  return LEVEL_BANDS.find((band) => band.covers.includes(level))?.value ?? null;
}

/**
 * The learning profile — the same three answers the welcome screen asks — edited
 * together and saved at once, so a half-changed profile never reaches the server.
 */
export const LearningProfileModal: React.FC<LearningProfileModalProps> = ({
  initial,
  onSave,
  onClose,
}) => {
  const t = useT();
  const [studyAim, setStudyAim] = useState(initial.studyAim);
  const [cefrLevel, setCefrLevel] = useState(bandOf(initial.cefrLevel));
  const [dailyGoal, setDailyGoal] = useState(initial.dailyGoal);

  const section = (label: string, children: React.ReactNode) => (
    <div className="space-y-2">
      <p className="text-xs font-bold text-slate-500 dark:text-slate-400">{label}</p>
      {children}
    </div>
  );

  return (
    <ModalPortal>
      <div
        className="fixed inset-0 z-50 bg-slate-950/35 backdrop-blur-md flex items-center justify-center p-4"
        onClick={onClose}
      >
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="learning-profile-title"
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-md bg-white dark:bg-slate-800 rounded-[32px] p-6 shadow-clay-xl border-clay border-blue-200 dark:border-slate-700 space-y-5 animate-scaleUp max-h-[90dvh] overflow-y-auto overscroll-contain"
        >
          <div className="flex items-center justify-between">
            <h3 id="learning-profile-title" className="text-lg font-extrabold text-slate-900 dark:text-slate-100">
              {t.profile.learningProfile}
            </h3>
            <button
              type="button"
              onClick={onClose}
              aria-label={t.profile.close}
              className="p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-500"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {section(
            t.profile.studyAim,
            <div role="radiogroup" aria-label={t.profile.studyAim} className="grid grid-cols-3 gap-2">
              {STUDY_AIMS.map((aim) => (
                <button
                  key={aim.id}
                  type="button"
                  role="radio"
                  aria-checked={studyAim === aim.id}
                  onClick={() => setStudyAim(aim.id)}
                  className={choice(studyAim === aim.id)}
                >
                  {aim.emoji} {t.data.studyAims[aim.id].label}
                </button>
              ))}
            </div>,
          )}

          {section(
            t.profile.currentLevel,
            <div role="radiogroup" aria-label={t.profile.currentLevel} className="grid grid-cols-3 gap-2">
              {LEVEL_BANDS.map((band) => (
                <button
                  key={band.value}
                  type="button"
                  role="radio"
                  aria-checked={cefrLevel === band.value}
                  onClick={() => setCefrLevel(band.value)}
                  className={choice(cefrLevel === band.value)}
                >
                  <span className="block">{t.data.levelBands[band.value].label}</span>
                  <span className="block text-[10px] font-medium opacity-70">{t.data.levelBands[band.value].hint}</span>
                </button>
              ))}
            </div>,
          )}

          {section(
            t.profile.dailyGoal,
            <div role="radiogroup" aria-label={t.profile.dailyGoal} className="grid grid-cols-4 gap-2">
              {DAILY_GOALS.map((goal) => (
                <button
                  key={goal.words}
                  type="button"
                  role="radio"
                  aria-checked={dailyGoal === goal.words}
                  onClick={() => setDailyGoal(goal.words)}
                  className={choice(dailyGoal === goal.words)}
                >
                  <span className="block">{t.data.wordCount(goal.words)}</span>
                  <span className="block text-[10px] font-medium opacity-70">{t.data.dailyGoalHint(goal.minutes)}</span>
                </button>
              ))}
            </div>,
          )}

          <div className="grid grid-cols-2 gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="py-3 rounded-button bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200 font-semibold text-sm border-2 border-slate-200 dark:border-slate-600 active:scale-[0.97] transition-all"
            >
              {t.profile.cancel}
            </button>
            <button
              type="button"
              onClick={() => onSave({ studyAim, cefrLevel, dailyGoal })}
              className="py-3 rounded-button bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm border-clay border-blue-400 shadow-clay active:scale-[0.97] transition-all"
            >
              {t.profile.save}
            </button>
          </div>
        </div>
      </div>
    </ModalPortal>
  );
};
