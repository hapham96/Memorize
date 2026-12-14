'use client';

import React from 'react';
import { ChevronRight, PenLine, Sparkles } from 'lucide-react';
import { STARTER_TOPICS, StarterTopic } from '@/data/starterTopics';
import { StudyAim } from '@/data/studyAims';
import { ModalPortal } from '@/components/layout/ModalPortal';
import { useT } from '@/i18n';

interface StartLearningModalProps {
  /** Names the suggested list after the learner's aim; none means everyday words. */
  aim?: StudyAim;
  /** One tap adds the topic's words and opens the first run on them. */
  onPickTopic: (topic: StarterTopic) => void;
  /** The server's Suggested Words for the aim and level. */
  onPickSuggested: () => void;
  /** Leaves the app tour to show how words are added by hand. */
  onAddOwn: () => void;
}

/**
 * How a brand-new account begins, asked once right after the welcome question.
 * Every way out except "tự thêm" ends in a first run, so studying starts without
 * typing a single word. No close button, like the question before it.
 */
export const StartLearningModal: React.FC<StartLearningModalProps> = ({
  aim,
  onPickTopic,
  onPickSuggested,
  onAddOwn,
}) => {
  const t = useT();
  const aimLabel = aim ? t.data.studyAims[aim]?.label : undefined;

  return (
    <ModalPortal>
      <div className="fixed inset-0 z-50 bg-slate-950/35 backdrop-blur-md flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-white dark:bg-slate-800 rounded-[32px] p-6 shadow-clay-xl border-clay border-blue-200 dark:border-slate-700 space-y-4 animate-scaleUp max-h-[90dvh] overflow-y-auto overscroll-contain">
          <div className="text-center space-y-1">
            <h3 className="text-xl font-extrabold text-slate-900 dark:text-slate-100">
              {t.onboarding.startLearning.title}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {t.onboarding.startLearning.subtitle}
            </p>
          </div>

          <section className="space-y-2">
            <div className="flex items-baseline justify-between gap-2">
              <p className="text-sm font-extrabold text-slate-900 dark:text-slate-100">
                {t.onboarding.startLearning.topicsTitle}
              </p>
              <span className="shrink-0 text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
                {t.onboarding.startLearning.topicsBadge}
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {STARTER_TOPICS.map((topic) => (
                <button
                  key={topic.id}
                  type="button"
                  onClick={() => onPickTopic(topic)}
                  className="p-3 rounded-2xl border-clay bg-slate-50 dark:bg-slate-900 border-blue-200 dark:border-slate-700 text-left hover:border-blue-500 hover:-translate-y-0.5 active:scale-[0.97] transition-all"
                >
                  <span className="block text-2xl" aria-hidden>
                    {topic.emoji}
                  </span>
                  <span className="block text-sm font-extrabold text-slate-900 dark:text-slate-100">
                    {t.data.topics[topic.id]?.label ?? topic.label}
                  </span>
                  <span className="block text-[10px] text-slate-500 dark:text-slate-400 leading-snug">
                    {t.onboarding.startLearning.topicMeta(topic.words.length, t.data.topics[topic.id]?.hint ?? topic.hint)}
                  </span>
                </button>
              ))}
            </div>
          </section>

          <button
            type="button"
            onClick={onPickSuggested}
            className="w-full p-3.5 rounded-2xl border-clay bg-blue-50 dark:bg-blue-950/40 border-blue-300 dark:border-slate-600 flex items-center gap-3 text-left hover:border-blue-500 active:scale-[0.98] transition-all"
          >
            <Sparkles className="w-5 h-5 shrink-0 text-amber-500" />
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-extrabold text-slate-900 dark:text-slate-100">
                {t.onboarding.startLearning.suggested(aimLabel)}
              </span>
              <span className="block text-[11px] text-slate-500 dark:text-slate-400">
                {t.onboarding.startLearning.suggestedHint}
              </span>
            </span>
            <ChevronRight className="w-4 h-4 shrink-0 text-slate-400" />
          </button>

          <button
            type="button"
            onClick={onAddOwn}
            className="w-full py-2 text-xs font-semibold text-slate-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 flex items-center justify-center gap-1.5 transition-colors"
          >
            <PenLine className="w-3.5 h-3.5" />
            {t.onboarding.startLearning.addOwn}
          </button>
        </div>
      </div>
    </ModalPortal>
  );
};
