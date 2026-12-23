'use client';

import React, { useState } from 'react';
import { Mascot } from '@/components/mascot/Mascot';
import { rateTodayLesson } from '@/lib/api/lesson-client';
import { trackEvent } from '@/lib/analytics';
import { topicName } from '@/i18n/messages/lesson';
import { LessonRating, TodayLesson } from '@/types/lesson';
import { useT } from '@/i18n';
import { LearntWords } from './LearntWords';
import { cardClass, columnClass, idleClass, primaryClass, quietClass, secondaryClass } from './styles';

const RATINGS: LessonRating[] = ['tooEasy', 'right', 'tooHard'];

interface LessonEndProps {
  /** With the finished lesson. */
  today: TodayLesson;
  isBusy: boolean;
  onClose: () => void;
  onMore: () => void;
  onPickTopic: () => void;
  onAddClassWords: () => void;
  error: string | null;
}

/** What was learnt, what comes tomorrow, and always a next step. */
export const LessonEnd: React.FC<LessonEndProps> = ({
  today,
  isBusy,
  onClose,
  onMore,
  onPickTopic,
  onAddClassWords,
  error,
}) => {
  const t = useT().lesson;
  const [rating, setRating] = useState<LessonRating | null>(null);
  const { topic, nextTopic, tomorrow } = today;
  const learnt = today.lesson?.learnt ?? [];
  const isTopicDone = !!topic && topic.done >= topic.total;
  const canLearnMore = !!tomorrow?.newCount;

  const rate = (next: LessonRating) => {
    setRating(next);
    trackEvent('lesson_rated', { rating: next });
    rateTodayLesson(next).catch((err) => console.warn('Could not save the rating:', err));
  };

  return (
    <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain">
      <div className={`${columnClass} min-h-full flex flex-col gap-4 px-4 py-5`}>
        <div className="text-center space-y-1">
          <Mascot mood="cheer" size={88} className="mx-auto" />
          <h2 className="text-2xl font-black text-slate-900 dark:text-slate-100">
            {learnt.length ? t.learnt(learnt.length) : t.reviewed(today.lesson?.reviewCount ?? 0)}
          </h2>
        </div>

        {learnt.length > 0 && <LearntWords words={learnt} />}

        {topic && isTopicDone && nextTopic ? (
          <section className={`${cardClass} p-4 space-y-2`}>
            <p className="font-extrabold text-slate-900 dark:text-slate-100">
              {t.topicDone(topicName(t, topic), topic.total)}
            </p>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              {t.nextTopic(topicName(t, nextTopic))}
            </p>
            <button type="button" disabled={isBusy} onClick={onMore} className={secondaryClass}>
              {t.startTopic(topicName(t, nextTopic))}
            </button>
            <button type="button" disabled={isBusy} onClick={onPickTopic} className={quietClass}>
              {t.otherTopic}
            </button>
          </section>
        ) : (
          <p className="text-center text-slate-700 dark:text-slate-200">
            {topic && (
              <b>
                {topicName(t, topic)} {topic.done}/{topic.total}.
              </b>
            )}{' '}
            {t.tomorrow(tomorrow?.reviewCount ?? 0, tomorrow?.newCount ?? 0)}
          </p>
        )}

        <div className="space-y-1.5">
          <p id="lesson-rating" className="text-center text-sm text-slate-500 dark:text-slate-400">
            {t.rateQuestion}
          </p>
          <div role="group" aria-labelledby="lesson-rating" className="grid grid-cols-3 gap-2">
            {RATINGS.map((option) => (
              <button
                key={option}
                type="button"
                aria-pressed={rating === option}
                onClick={() => rate(option)}
                className={`min-h-[46px] rounded-2xl border-clay text-sm font-bold transition-all ${
                  rating === option ? 'bg-blue-600 border-blue-400 text-white' : idleClass
                }`}
              >
                {t.ratings[option]}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-auto">
          {error && (
            <p role="alert" className="pb-2 text-center text-sm font-bold text-red-600 dark:text-red-400">
              {error}
            </p>
          )}
          <button type="button" onClick={onClose} className={primaryClass}>
            {t.done}
          </button>
          {canLearnMore && !(isTopicDone && nextTopic) && (
            <button type="button" disabled={isBusy} onClick={onMore} className={quietClass}>
              {t.more}
            </button>
          )}
          <button type="button" disabled={isBusy} onClick={onAddClassWords} className={quietClass}>
            {t.addClassWords}
          </button>
        </div>
      </div>
    </div>
  );
};
