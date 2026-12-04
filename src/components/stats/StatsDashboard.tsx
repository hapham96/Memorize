'use client';

import React from 'react';
import { Flame, BookOpen, Repeat, CheckCircle2 } from 'lucide-react';
import { ActivityDay, LearningProgress, UserProgress, VocabularySet, Word } from '@/types';
import { StatsSummary } from '@/types/stats';
import { ActivityHeatmap } from './ActivityHeatmap';
import { LeaderboardCard } from './LeaderboardCard';
import { GrowthChart } from './GrowthChart';
import { useT } from '@/i18n';

/**
 * The Vocabulary Growth chart is held back until the backend keeps the history
 * it needs (mastered and due per day); until then only a device-local snapshot
 * exists, which reads as wrong. Snapshots keep being recorded meanwhile.
 */
const SHOW_GROWTH_CHART = false;

interface StatsDashboardProps {
  progress: UserProgress;
  learning: LearningProgress | null;
  activity: ActivityDay[] | null;
  /** The server's word counters, which win over the local ones; null until it answers. */
  summary: StatsSummary | null;
  /** For the growth chart, which reads the cached word library. */
  allWords: Word[];
  vocabularySets: VocabularySet[];
}

export const StatsDashboard: React.FC<StatsDashboardProps> = ({
  progress,
  learning,
  activity,
  summary,
  allWords,
  vocabularySets,
}) => {
  const t = useT();
  const masteredCount = summary?.masteredCount ?? progress.masteredCount;
  const wordsLearned = summary
    ? summary.learningCount + summary.masteredCount
    : progress.wordsLearned;
  const totalReviews = learning?.totalReviews ?? 0;
  const correctReviews = learning?.correctReviews ?? 0;
  const accuracy = Math.round((correctReviews / Math.max(1, totalReviews)) * 100);

  return (
    <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-5 py-4 pb-28 lg:pb-8">
      <div className="mx-auto w-full max-w-2xl space-y-4">
      <div>
        <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">{t.stats.title}</h2>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          {t.stats.subtitle}
        </p>
      </div>

      <ActivityHeatmap activity={activity} />

      <div className="grid grid-cols-2 gap-2.5">
        <div className="bg-white dark:bg-slate-800 p-3 rounded-card border-clay border-blue-200 dark:border-slate-700">
          <div className="flex items-center gap-2 text-slate-400 text-xs mb-1">
            <BookOpen className="w-4 h-4 text-blue-500" />
            <span>{t.stats.wordsLearned}</span>
          </div>
          <p className="text-xl font-black text-slate-900 dark:text-slate-100">
            {wordsLearned}
          </p>
          <span className="text-[10px] text-emerald-500 font-semibold">
            {t.stats.masteredCount(masteredCount)}
            {summary && t.stats.inLibrary(summary.totalWords)}
          </span>
        </div>

        <div className="bg-white dark:bg-slate-800 p-3 rounded-card border-clay border-blue-200 dark:border-slate-700">
          <div className="flex items-center gap-2 text-slate-400 text-xs mb-1">
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
            <span>{t.stats.accuracy}</span>
          </div>
          <p className="text-xl font-black text-slate-900 dark:text-slate-100">
            {totalReviews > 0 ? `${accuracy}%` : '—'}
          </p>
          <span className="text-[10px] text-slate-400 font-semibold">
            {t.stats.correctOf(correctReviews, totalReviews)}
          </span>
        </div>

        <div className="bg-white dark:bg-slate-800 p-3 rounded-card border-clay border-blue-200 dark:border-slate-700">
          <div className="flex items-center gap-2 text-slate-400 text-xs mb-1">
            <Flame className="w-4 h-4 text-orange-500" />
            <span>{t.stats.currentStreak}</span>
          </div>
          <p className="text-xl font-black text-slate-900 dark:text-slate-100">
            {t.stats.days(learning?.streak ?? '–')}
          </p>
          <span className="text-[10px] text-orange-500 font-semibold">
            {t.stats.bestStreak(learning?.bestStreak ?? '–')}
          </span>
        </div>

        <div className="bg-white dark:bg-slate-800 p-3 rounded-card border-clay border-blue-200 dark:border-slate-700">
          <div className="flex items-center gap-2 text-slate-400 text-xs mb-1">
            <Repeat className="w-4 h-4 text-purple-500" />
            <span>{t.stats.reviewsDone}</span>
          </div>
          <p className="text-xl font-black text-slate-900 dark:text-slate-100">
            {totalReviews}
          </p>
        </div>
      </div>

      {SHOW_GROWTH_CHART && <GrowthChart allWords={allWords} vocabularySets={vocabularySets} />}

      {/* Ranking — top learners across all accounts */}
      <LeaderboardCard currentUserId={progress.userId} currentUserName={progress.name} />
      </div>
    </div>
  );
};
