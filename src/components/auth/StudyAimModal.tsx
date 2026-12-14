'use client';

import React, { useState } from 'react';
import { ArrowRight, GraduationCap } from 'lucide-react';
import { CEFRLevel } from '@/types';
import { DAILY_GOALS, LEVEL_BANDS, STUDY_AIMS, StudyAim } from '@/data/studyAims';
import { ModalPortal } from '@/components/layout/ModalPortal';
import { Mascot } from '@/components/mascot/Mascot';
import { useT } from '@/i18n';

interface StudyAimModalProps {
  /**
   * Right after sign-up: opens as the welcome screen and also asks the daily
   * goal. Asked later (more words), it is only the aim and level question.
   */
  isWelcome?: boolean;
  /** The goal pre-selected on the welcome screen, from settings. */
  initialDailyGoal?: number;
  /** `dailyGoal` is set only when the welcome screen asked for it. */
  onConfirm: (aim: StudyAim, level: CEFRLevel, dailyGoal?: number) => void;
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
 * The one question asked right after sign-up. No close button: the two ways out
 * are answering or "Để sau", so a tap outside never dismisses it.
 */
export const StudyAimModal: React.FC<StudyAimModalProps> = ({
  isWelcome = false,
  initialDailyGoal,
  onConfirm,
  onSkip,
}) => {
  const t = useT();
  const [aim, setAim] = useState<StudyAim | null>(null);
  const [level, setLevel] = useState<CEFRLevel | null>(null);
  // Pre-selected, so the goal never stands between a new learner and "Tiếp tục".
  const [dailyGoal, setDailyGoal] = useState(() =>
    DAILY_GOALS.some((goal) => goal.words === initialDailyGoal)
      ? (initialDailyGoal as number)
      : DAILY_GOALS[1].words,
  );

  return (
    <ModalPortal>
      <div className="fixed inset-0 z-50 bg-slate-950/35 backdrop-blur-md flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-white dark:bg-slate-800 rounded-[32px] p-6 shadow-clay-xl border-clay border-blue-200 dark:border-slate-700 space-y-5 animate-scaleUp max-h-[90dvh] overflow-y-auto overscroll-contain">
          {isWelcome ? (
            <div className="text-center space-y-2">
              <Mascot mood="wave" size={72} className="mx-auto" />
              <h3 className="text-xl font-extrabold text-slate-900 dark:text-slate-100">
                {t.onboarding.studyAim.welcomeTitle}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                {t.onboarding.studyAim.welcomeBody}
                <br />
                {t.onboarding.studyAim.welcomeBody2}
              </p>
            </div>
          ) : (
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
          )}

          {isWelcome && (
            <p className="text-xs font-bold text-slate-500 dark:text-slate-400 text-center -mb-3">
              {t.onboarding.studyAim.aimQuestion}
            </p>
          )}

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

          {isWelcome && (
            <div className="space-y-2">
              <p className="text-xs font-bold text-slate-500 dark:text-slate-400 text-center">
                {t.onboarding.studyAim.goalQuestion}
              </p>
              <div role="radiogroup" aria-label={t.onboarding.studyAim.goalGroupLabel} className="grid grid-cols-4 gap-2">
                {DAILY_GOALS.map((goal) => (
                  <button
                    key={goal.words}
                    type="button"
                    role="radio"
                    aria-checked={dailyGoal === goal.words}
                    onClick={() => setDailyGoal(goal.words)}
                    className={choice(dailyGoal === goal.words)}
                  >
                    <span className="block text-sm font-extrabold">{t.data.wordCount(goal.words)}</span>
                    <span className="block text-[10px] opacity-70">{t.data.dailyGoalHint(goal.minutes)}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="space-y-2">
            <button
              type="button"
              onClick={() => aim && level && onConfirm(aim, level, isWelcome ? dailyGoal : undefined)}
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
