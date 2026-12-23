'use client';

import React from 'react';
import { ChevronRight, Loader2, Plus } from 'lucide-react';
import { Mascot } from '@/components/mascot/Mascot';
import { soundFX } from '@/lib/audio';
import { topicName } from '@/i18n/messages/lesson';
import { TodayLesson } from '@/types/lesson';
import { useT } from '@/i18n';
import { quietClass, secondaryClass } from './styles';

export interface LessonHome {
  /** Null until the server answers. */
  today: TodayLesson | null;
  isBusy: boolean;
  error: string | null;
  onRetry: () => void;
  onStart: () => void;
  onMore: () => void;
  onAddClassWords: () => void;
  onPickTopic: () => void;
}

/** Home for a learner on the Daily Lesson: one button, today's lesson. */
export const LessonHomeCard: React.FC<LessonHome> = ({
  today,
  isBusy,
  error,
  onRetry,
  onStart,
  onMore,
  onAddClassWords,
  onPickTopic,
}) => {
  const t = useT().lesson;
  const lesson = today?.lesson ?? null;
  const isOpen = !!lesson && !lesson.finished;
  const isDone = !!today?.doneToday && !isOpen;
  const isEmpty = !!today && !isOpen && !isDone;
  const topic = today?.topic ?? null;
  const tomorrow = today?.tomorrow;
  const total = lesson ? lesson.reviewCount + lesson.newCount : 0;

  const tap = (run: () => void) => () => {
    soundFX.playPop();
    run();
  };

  return (
    <>
      <section className="bg-white dark:bg-slate-800 rounded-[28px] p-5 border-clay border-blue-200 dark:border-slate-700 shadow-clay space-y-4">
        <div className="flex items-center gap-3">
          <Mascot mood={isDone ? 'happy' : 'wave'} size={72} className="shrink-0" />
          <div className="min-w-0">
            <h2 className="text-xl font-black text-slate-900 dark:text-slate-100">
              {isDone ? t.doneTitle : isEmpty ? t.nothingLeft : t.todayTitle}
            </h2>
            {isDone && (
              <p className="text-sm text-slate-600 dark:text-slate-300">
                {t.tomorrow(tomorrow?.reviewCount ?? 0, tomorrow?.newCount ?? 0)}
              </p>
            )}
          </div>
        </div>

        {!today && !error && (
          <Loader2 aria-label="…" className="w-6 h-6 my-3 mx-auto animate-spin text-blue-600" />
        )}

        {isOpen && (
          <button
            type="button"
            disabled={isBusy}
            onClick={tap(onStart)}
            className="cta-primary cta-shine cta-pulse w-full py-4 px-4 rounded-[22px] border border-white/25 text-white font-black text-lg flex items-center justify-center gap-2 disabled:opacity-60"
          >
            {lesson.started
              ? t.resume(lesson.doneCount, total)
              : t.start(lesson.reviewCount, lesson.newCount)}
            <ChevronRight className="cta-nudge w-5 h-5 stroke-[2.6px]" />
          </button>
        )}
        {isDone && !!tomorrow?.newCount && (
          <button type="button" disabled={isBusy} onClick={tap(onMore)} className={secondaryClass}>
            {t.more}
          </button>
        )}

        {error && (
          <div className="space-y-2">
            <p role="alert" className="text-center text-sm font-bold text-red-600 dark:text-red-400">
              {error}
            </p>
            {!today && (
              <button type="button" disabled={isBusy} onClick={onRetry} className={secondaryClass}>
                {t.retry}
              </button>
            )}
          </div>
        )}

        {topic && (
          <div className="space-y-1.5">
            <div className="flex items-baseline justify-between gap-3 text-sm text-slate-600 dark:text-slate-300">
              <span className="font-semibold">{topicName(t, topic)}</span>
              <b className="tabular-nums">
                {topic.done}/{topic.total}
              </b>
            </div>
            <div className="h-2.5 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
              <div
                className="h-full rounded-full bg-blue-500 transition-[width] duration-700"
                style={{ width: `${(topic.done / topic.total) * 100}%` }}
              />
            </div>
          </div>
        )}
      </section>

      {today && (
        <button
          type="button"
          disabled={isBusy}
          onClick={tap(onAddClassWords)}
          className="w-full flex items-center gap-3.5 p-3.5 pr-4 rounded-[24px] bg-white dark:bg-slate-800 border-clay border-blue-200 dark:border-slate-700 shadow-clay-sm text-left active:scale-[0.98] transition-all"
        >
          <span className="cta-primary w-11 h-11 rounded-2xl flex items-center justify-center text-white shrink-0">
            <Plus className="w-5 h-5 stroke-[2.8px]" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block font-extrabold text-sm text-slate-900 dark:text-slate-100">
              {t.addClassWords}
            </span>
            <span className="block text-xs text-slate-500 dark:text-slate-400">{t.classWordsHint}</span>
          </span>
          <ChevronRight className="w-4 h-4 shrink-0 text-blue-600 dark:text-blue-300" />
        </button>
      )}

      {topic && (
        <button type="button" disabled={isBusy} onClick={tap(onPickTopic)} className={quietClass}>
          {t.otherTopic}
        </button>
      )}
    </>
  );
};
