'use client';

import React from 'react';
import { Check } from 'lucide-react';
import { LessonMessages, topicName } from '@/i18n/messages/lesson';
import { TopicProgress } from '@/types/lesson';
import { idleClass, quietClass } from './styles';

/** The themes of a grade. A finished one cannot be picked again. */
export const TopicChoices: React.FC<{
  t: LessonMessages;
  topics: TopicProgress[];
  isBusy: boolean;
  onPick: (topicSetId: string) => void;
  /** "Để sau": the first theme stands until another is picked. */
  onLater?: () => void;
}> = ({ t, topics, isBusy, onPick, onLater }) => (
  <div className="space-y-4">
    <div className="space-y-1">
      <h2 className="text-2xl font-black text-slate-900 dark:text-slate-100">{t.topicTitle}</h2>
      <p className="text-sm text-slate-600 dark:text-slate-300">{t.topicHint}</p>
    </div>
    <div className="grid grid-cols-2 gap-2.5">
      {topics.map((topic) => {
        const isDone = topic.done >= topic.total;
        return (
          <button
            key={topic.id}
            type="button"
            disabled={isBusy || isDone}
            onClick={() => onPick(topic.id)}
            className={`min-h-[64px] px-3 py-2.5 rounded-2xl border-clay text-left active:scale-[0.98] disabled:opacity-60 transition-all ${idleClass}`}
          >
            <span className="block text-sm font-extrabold">{topicName(t, topic)}</span>
            <span className="flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
              {t.topicSize(topic.done, topic.total)}
              {isDone && <Check className="w-3.5 h-3.5 text-emerald-600" />}
            </span>
          </button>
        );
      })}
    </div>
    {onLater && (
      <button type="button" disabled={isBusy} onClick={onLater} className={quietClass}>
        {t.later}
      </button>
    )}
  </div>
);
