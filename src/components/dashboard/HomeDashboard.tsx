'use client';

import React, { useEffect } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  Brain,
  ChevronRight,
  BookOpen,
  Plus,
  Sparkles,
} from 'lucide-react';
import { ActivityDay, LearningProgress, UserProgress } from '@/types';
import { StatsSummary } from '@/types/stats';
import { QueueCounts, RUN_SIZE } from '@/lib/api/review-queue-client';
import { totalReviewsIn, weekdayColumn } from '@/lib/activity';
import { Mascot, MascotMood } from '@/components/mascot/Mascot';
import { MascotMoment, greetingMoment, useMascotLine } from '@/components/mascot/mascotLines';
import { AnimatedLine } from '@/components/mascot/AnimatedLine';
import { soundFX } from '@/lib/audio';
import { burstConfetti, vietnamDay } from '@/lib/celebrate';
import { hasCelebrated, markCelebrated } from '@/lib/storage';
import { ReminderRow } from '@/components/dashboard/ReminderRow';
import { LessonHome, LessonHomeCard } from '@/components/lesson/LessonHomeCard';
import type { ReminderRowKind } from '@/lib/notification-prompt';
import { GradeChoices } from '@/components/lesson/GradeChoices';
import { cardClass } from '@/components/lesson/styles';
import { LessonGrade } from '@/types/lesson';
import { useT } from '@/i18n';

/** A soft wash of colour behind the today card, by the hour on this device. */
const DAYLIGHT_GLOW: Record<string, string> = {
  greetMorning: 'bg-amber-300/45 dark:bg-amber-400/20',
  greetAfternoon: 'bg-emerald-300/40 dark:bg-emerald-400/15',
  greetEvening: 'bg-orange-300/40 dark:bg-rose-400/20',
  greetNight: 'bg-indigo-400/30 dark:bg-indigo-400/25',
};

interface HomeDashboardProps {
  /** Set for a learner on the Daily Lesson, whose card replaces the button. */
  lesson: LessonHome | null;
  /** Set for an account that said "Để sau" to the grade question: asked here, in a card. */
  onPickGrade: ((grade: LessonGrade) => void) | null;
  progress: UserProgress;
  /**
   * `GET /stats/summary` for this account, or null while it has not answered.
   * Every counter it carries wins over the locally derived one — it counts the
   * whole account, not just what this device has seen.
   */
  summary?: StatsSummary | null;
  learning: LearningProgress | null;
  /** Reviews per day, oldest first; null until the server answers. */
  activity: ActivityDay[] | null;
  /** The words due now; null until the server answers. */
  queue: QueueCounts | null;
  isStartingReview?: boolean;
  reviewError?: string | null;
  onStartReview: () => void;
  onOpenAddWord: () => void;
  /** Where the button leads once nothing is due. */
  onOpenPractice: () => void;
  /** Suggested Words on offer; null or 0 hides their button. */
  moreWordCount: number | null;
  onGetMoreWords: () => void;
  /** The Reminder Row's line right now, or null for no row. */
  reminderRow: ReminderRowKind | null;
  /** Safari or Chrome: what the "open in a browser" line names. */
  reminderBrowser: string;
  /** "install" opens the steps; "enable" must call the browser's prompt from this click. */
  onReminderRowAction: (kind: 'install' | 'enable' | 'install_android') => void;
  onCloseReminderRow: (kind: ReminderRowKind) => void;
  /** A run was just completed: Memo cheers for it. */
  justFinishedRun?: boolean;
}

export const HomeDashboard: React.FC<HomeDashboardProps> = ({
  lesson,
  onPickGrade,
  progress,
  summary = null,
  learning,
  activity,
  queue,
  isStartingReview = false,
  reviewError = null,
  onStartReview,
  onOpenAddWord,
  onOpenPractice,
  moreWordCount,
  onGetMoreWords,
  reminderRow,
  reminderBrowser,
  onReminderRowAction,
  onCloseReminderRow,
  justFinishedRun = false,
}) => {
  const t = useT();
  const reduceMotion = useReducedMotion();
  const learnedToday = summary?.learnedToday ?? 0;
  const wordsLearned = summary
    ? summary.learningCount + summary.masteredCount
    : progress.wordsLearned;

  const goalPercentage = Math.min(
    100,
    Math.round((learnedToday / progress.dailyGoal) * 100)
  );

  // The last seven days of the account's review history.
  const weeklyActivity = (activity ?? []).slice(-7).map((day, i, week) => ({
    date: day.date,
    count: day.count,
    dayLabel: t.home.weekdays[weekdayColumn(day.date)],
    isToday: i === week.length - 1,
  }));
  const weeklyTotal = totalReviewsIn(weeklyActivity);
  const weeklyMax = Math.max(...weeklyActivity.map((item) => item.count), 1);

  // Memori says the most urgent thing first. A streak is at risk while the
  // server has seen nothing from this account today.
  const streak = learning?.streak ?? 0;
  const streakAtRisk = streak > 0 && !learning?.activeToday;
  const dueCount = queue ? queue.fresh + queue.again : null;
  const [mascotMood, mascotMoment, mascotCount]: [MascotMood, MascotMoment, number?] = justFinishedRun
    ? ['cheer', 'runDone']
    : streakAtRisk
    ? ['worried', 'streakAtRisk', streak]
    : goalPercentage >= 100
    ? ['cheer', 'goalDone']
    : dueCount !== null && dueCount > 0
    ? ['think', 'dueReview', dueCount]
    : ['wave', greetingMoment()];
  const mascotLine = useMascotLine(mascotMoment, mascotCount);
  const daylight = DAYLIGHT_GLOW[greetingMoment()];

  // The goal filled: confetti and a "ting" once per day per account, timed to
  // land as the bar finishes filling. Needs the server's count — the 0 shown
  // before it answers must not count as anything.
  const goalReached = !lesson && summary !== null && goalPercentage >= 100;
  useEffect(() => {
    if (!goalReached) return;
    const today = vietnamDay();
    if (hasCelebrated('goal', today)) return;
    markCelebrated('goal', today);
    const timer = setTimeout(() => {
      void burstConfetti('small');
      soundFX.playChime();
    }, 900);
    return () => clearTimeout(timer);
  }, [goalReached]);

  // One button: study what is due, else add a first word, else practise freely.
  const isAllDone = dueCount === 0;
  const hasNoWords = isAllDone && summary !== null && wordsLearned === 0;
  const main = !isAllDone
    ? {
        label:
          dueCount === null
            ? t.home.studyToday
            : dueCount > RUN_SIZE
            ? t.home.studyRun(RUN_SIZE)
            : t.home.studyDueToday(dueCount),
        Icon: Brain,
        onClick: onStartReview,
      }
    : hasNoWords
    ? { label: t.home.addWords, Icon: Plus, onClick: onOpenAddWord }
    : { label: t.home.practiceMore, Icon: BookOpen, onClick: onOpenPractice };

  // A soft pop on the main action (silent when sounds are off in Settings).
  const handleMain = () => {
    soundFX.playPop();
    main.onClick();
  };

  // One line under Memo's: what the button holds.
  const detail = !isAllDone
    ? [
        queue?.fresh ? t.home.freshCount(queue.fresh) : null,
        queue?.again ? t.home.againCount(queue.again) : null,
      ]
        .filter(Boolean)
        .join(' · ')
    : hasNoWords
    ? t.home.addSomeToStart
    : t.home.allDone;

  return (
    <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-4 md:px-8 py-5 pb-28 lg:pb-8 animate-fadeIn">
      {/* A readable column: full-width cards stretch thin on a desktop pane. */}
      <div className="mx-auto w-full max-w-2xl space-y-4">
      {lesson ? (
        <LessonHomeCard {...lesson} />
      ) : onPickGrade && !dueCount && wordsLearned === 0 ? null : (
      /* Today: Memo's line, the one main action (see `main`) and the daily goal. */
      <section className="relative isolate overflow-hidden bg-white dark:bg-slate-800 rounded-[28px] p-5 border-clay border-blue-200 dark:border-slate-700 shadow-clay space-y-4">
        <div
          aria-hidden="true"
          className={`daylight-glow pointer-events-none absolute -top-20 -right-16 -z-10 w-64 h-64 rounded-full blur-3xl ${daylight}`}
        />
        <div className="flex items-center gap-3">
          <Mascot mood={mascotMood} size={64} className="shrink-0" />
          <div className="min-w-0">
            <h2 className="text-base md:text-lg font-black text-slate-900 dark:text-slate-100">
              <AnimatedLine text={mascotLine} />
            </h2>
            <p className="text-xs font-bold text-slate-500 dark:text-slate-400">{detail}</p>
          </div>
        </div>

        {!isAllDone ? (
          // Something is due: the run is the one big action on the screen.
          <button
            type="button"
            onClick={handleMain}
            disabled={isStartingReview}
            className="cta-primary cta-shine cta-pulse w-full py-4 pl-4 pr-5 rounded-[22px] border border-white/25 text-white font-black text-base md:text-lg flex items-center justify-center gap-3 disabled:opacity-60"
          >
            <span className="w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center shrink-0">
              <main.Icon className="w-5 h-5" />
            </span>
            <span>{isStartingReview ? t.home.loading : main.label}</span>
            <ChevronRight className="cta-nudge w-5 h-5 stroke-[2.6px]" />
          </button>
        ) : null}
        {!isAllDone && !!moreWordCount && (
          // Words are due, but more can still be taken: a quieter line under the run.
          <button
            type="button"
            onClick={() => {
              soundFX.playPop();
              onGetMoreWords();
            }}
            disabled={isStartingReview}
            className="w-full py-2.5 px-4 rounded-button bg-blue-50 dark:bg-blue-950/40 hover:bg-blue-100 dark:hover:bg-blue-900/40 border-clay border-blue-300 dark:border-slate-600 text-blue-700 dark:text-blue-300 font-extrabold text-sm flex items-center justify-center gap-2 hover:-translate-y-0.5 active:scale-[0.97] disabled:opacity-60 transition-all duration-200"
          >
            <Sparkles className="cta-twinkle w-4 h-4 text-amber-500" />
            {t.home.getMore(moreWordCount)}
          </button>
        )}
        {isAllDone && (
          // Nothing due: the day is done, so the follow-ups sit side by side
          // at a calmer size instead of shouting like the run button.
          <div className={`grid gap-2.5 ${moreWordCount ? 'sm:grid-cols-2' : ''}`}>
            <button
              type="button"
              onClick={handleMain}
              disabled={isStartingReview}
              className="cta-primary cta-shine py-3 px-4 rounded-button border border-white/25 text-white font-extrabold text-sm flex items-center justify-center gap-2 disabled:opacity-60"
            >
              <main.Icon className="w-4 h-4" />
              <span>{isStartingReview ? t.home.loading : main.label}</span>
              <ChevronRight className="cta-nudge w-4 h-4 stroke-[2.6px]" />
            </button>
            {!!moreWordCount && (
              <button
                type="button"
                onClick={() => {
              soundFX.playPop();
              onGetMoreWords();
            }}
                disabled={isStartingReview}
                className="py-3 px-4 rounded-button bg-blue-50 dark:bg-blue-950/40 hover:bg-blue-100 dark:hover:bg-blue-900/40 border-clay border-blue-300 dark:border-slate-600 text-blue-700 dark:text-blue-300 font-extrabold text-sm flex items-center justify-center gap-2 hover:-translate-y-0.5 active:scale-[0.97] disabled:opacity-60 transition-all duration-200"
              >
                <Sparkles className="cta-twinkle w-4 h-4 text-amber-500" />
                {hasNoWords ? t.home.getSuggested(moreWordCount) : t.home.getMore(moreWordCount)}
              </button>
            )}
          </div>
        )}
        {!isAllDone && learning?.totalReviews === 0 && (
          <p className="text-xs font-bold text-slate-500 dark:text-slate-400 text-center">
            {t.home.firstDayHint}
          </p>
        )}
        {reviewError && (
          <p role="alert" className="text-xs font-bold text-red-500 text-center">
            {reviewError}
          </p>
        )}

        <div className="space-y-1.5 pt-1">
          <div className="flex items-baseline justify-between text-xs font-bold text-slate-500 dark:text-slate-400">
            <span>{t.home.dailyGoal}</span>
            <span className="text-slate-900 dark:text-slate-100">
              {t.home.goalProgress(learnedToday, progress.dailyGoal)}
              {goalPercentage >= 100 && (
                <motion.span
                  className="inline-block ml-1"
                  initial={reduceMotion ? false : { scale: 0, rotate: -30 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ type: 'spring', stiffness: 400, damping: 12, delay: 1 }}
                >
                  🎉
                </motion.span>
              )}
            </span>
          </div>
          <div
            role="progressbar"
            aria-label={t.home.dailyGoal}
            aria-valuenow={goalPercentage}
            aria-valuemin={0}
            aria-valuemax={100}
            className="h-2.5 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden"
          >
            {/* Fills from empty on every visit; a full bar keeps a light sweeping across it. */}
            <motion.div
              className={`h-full rounded-full ${goalPercentage >= 100 ? 'goal-full' : 'bg-blue-500'}`}
              initial={reduceMotion ? false : { width: 0 }}
              animate={{ width: `${goalPercentage}%` }}
              transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1], delay: 0.15 }}
            />
          </div>
        </div>
      </section>
      )}

      {/* Under the words they added themselves, if any. */}
      {onPickGrade && (
        <section className={`${cardClass} p-5`}>
          <GradeChoices
            t={t.lesson}
            isBusy={false}
            onPick={(grade) => {
              soundFX.playPop();
              onPickGrade(grade);
            }}
          />
        </section>
      )}

      {reminderRow && (
        <ReminderRow
          kind={reminderRow}
          browser={reminderBrowser}
          onAction={onReminderRowAction}
          onClose={onCloseReminderRow}
        />
      )}

      {/* The main button already adds a word while there are none. */}
      {!lesson && (!hasNoWords || onPickGrade) && (
        <button
          type="button"
          onClick={() => {
            soundFX.playPop();
            onOpenAddWord();
          }}
          className="group w-full flex items-center gap-3.5 p-3.5 pr-4 rounded-[24px] bg-white dark:bg-slate-800 border-clay border-blue-200 dark:border-slate-700 shadow-clay-sm text-left hover:-translate-y-0.5 hover:border-blue-400 dark:hover:border-blue-500/60 hover:shadow-clay-md active:scale-[0.98] transition-all duration-200"
        >
          {/* The plus turns a quarter on hover, like a lid coming off. */}
          <span className="cta-primary w-11 h-11 rounded-2xl flex items-center justify-center text-white shrink-0">
            <Plus className="w-5 h-5 stroke-[2.8px] transition-transform duration-300 group-hover:rotate-90" />
          </span>
          <span className="min-w-0">
            <span className="block font-extrabold text-sm text-slate-900 dark:text-slate-100">{t.home.addWords}</span>
            <span className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              {t.home.addWordHint}
            </span>
          </span>
          <span className="ml-auto w-8 h-8 rounded-full bg-blue-50 dark:bg-blue-900/30 flex items-center justify-center shrink-0 transition-colors group-hover:bg-blue-600">
            <ChevronRight className="w-4 h-4 text-blue-600 dark:text-blue-300 transition-all duration-200 group-hover:translate-x-0.5 group-hover:text-white" />
          </span>
        </button>
      )}

      {/* Weekly Activity Bar Chart */}
      <div className="bg-white dark:bg-slate-800 rounded-[24px] p-5 border-clay border-blue-200 dark:border-slate-700 shadow-clay-sm">
        <div className="flex justify-between items-center mb-3">
          <div>
            <h4 className="font-extrabold text-sm text-slate-900 dark:text-slate-100">{t.home.weeklyTitle}</h4>
            <p className="text-[11px] text-slate-400">{t.home.weeklySubtitle}</p>
          </div>
          <span className="text-[11px] font-extrabold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/30 px-2.5 py-1 rounded-full">
            {t.home.reviews(weeklyTotal)}
          </span>
        </div>

        <div className="flex items-end justify-between h-28 gap-2 pt-2">
          {weeklyActivity.map((item, idx) => {
            const height = (item.count / weeklyMax) * 100;
            const isToday = item.isToday;
            return (
              <div key={idx} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end">
                <span
                  className={`text-[10px] font-extrabold tabular-nums ${
                    item.count > 0
                      ? isToday
                        ? 'text-blue-700 dark:text-blue-300'
                        : 'text-slate-500 dark:text-slate-400'
                      : 'text-transparent'
                  }`}
                  aria-hidden={item.count === 0}
                >
                  {item.count}
                </span>
                <div className="w-full flex-1 flex items-end">
                  <motion.div
                    // The height is plain CSS; the growth is a scale from the
                    // bottom, which needs no layout and cannot get stuck at 0.
                    style={{
                      height: item.count > 0 ? `max(${height}%, 6px)` : '4px',
                      transformOrigin: 'bottom',
                    }}
                    initial={reduceMotion ? false : { scaleY: 0 }}
                    animate={{ scaleY: 1 }}
                    transition={{ type: 'spring', stiffness: 140, damping: 18, delay: 0.1 + idx * 0.07 }}
                    title={t.home.reviews(item.count)}
                    className={`w-full rounded-lg transition-colors duration-500 ${
                      item.count === 0
                        ? 'bg-slate-200 dark:bg-slate-700'
                        : isToday
                        ? 'bg-blue-600'
                        : 'bg-blue-400/60 dark:bg-blue-400/40'
                    }`}
                  />
                </div>
                <span
                  className={`text-[10px] font-bold ${
                    isToday ? 'text-blue-600 dark:text-blue-400' : 'text-slate-400'
                  }`}
                >
                  {item.dayLabel}
                </span>
              </div>
            );
          })}
        </div>
      </div>
      </div>
    </div>
  );
};
