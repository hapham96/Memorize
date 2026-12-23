'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Loader2, X } from 'lucide-react';
import { StudyAimModal } from '@/components/auth/StudyAimModal';
import type { StudyAim } from '@/data/studyAims';
import { trackEvent } from '@/lib/analytics';
import { ApiError } from '@/lib/api/client';
import {
  claimTrial,
  fetchLessonPlan,
  fetchTodayLesson,
  saveLessonPlan,
  startExtraLesson,
} from '@/lib/api/lesson-client';
import { clearTrial, loadTrial } from '@/lib/trial';
import { CEFRLevel } from '@/types';
import { LessonGrade, TodayLesson, TopicProgress } from '@/types/lesson';
import { useT } from '@/i18n';
import { GradeChoices } from './GradeChoices';
import { LessonEnd } from './LessonEnd';
import { LessonScreen } from './LessonScreen';
import { TopicChoices } from './TopicChoices';
import { columnClass, secondaryClass } from './styles';

/** Where the lesson screens open; `claim` first keeps a finished trial. */
export type LessonEntry = 'claim' | 'grade' | 'topic' | 'lesson' | 'extra';

type Step =
  | { kind: 'loading' }
  | { kind: 'grade' }
  | { kind: 'aim' }
  | { kind: 'topic'; topics: TopicProgress[] }
  | { kind: 'lesson'; today: TodayLesson }
  | { kind: 'end'; today: TodayLesson };

interface LessonFlowProps {
  entry: LessonEntry;
  /** The grade already picked on Home, for the entry `grade`. */
  pickedGrade?: LessonGrade | null;
  /** False for the first questions of a new account: "Để sau" is their way out. */
  canLeave: boolean;
  /** "Khác" also needs the aim and level, unless the account already has them. */
  needsAim: boolean;
  onSaveAim: (aim: StudyAim, level: CEFRLevel) => Promise<void>;
  track: <T>(request: Promise<T>) => Promise<T>;
  onToday: (today: TodayLesson) => void;
  onLessonOpened: (today: TodayLesson) => void;
  onWordFinished: (headword: string) => void;
  onLessonFinished: (today: TodayLesson) => void;
  onTrialClaimed: () => void;
  /** "Để sau" on the grade question; `onClose` follows. */
  onGradeSkipped: () => void;
  onAddClassWords: () => Promise<void>;
  onClose: () => void;
}

/** From the grade question to the end of the lesson, one screen at a time. */
export const LessonFlow: React.FC<LessonFlowProps> = ({
  entry,
  pickedGrade = null,
  canLeave,
  needsAim,
  onSaveAim,
  track,
  onToday,
  onLessonOpened,
  onWordFinished,
  onLessonFinished,
  onTrialClaimed,
  onGradeSkipped,
  onAddClassWords,
  onClose,
}) => {
  const t = useT().lesson;
  const [step, setStep] = useState<Step>(
    entry === 'grade' && !pickedGrade ? { kind: 'grade' } : { kind: 'loading' },
  );
  const [isBusy, setIsBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const hasOpenedRef = useRef(false);
  /** A grade was saved here and Home has not heard of it yet. */
  const isPlanNewsRef = useRef(false);
  const hasLeftRef = useRef(false);

  const attempt = async (action: () => Promise<void>) => {
    setIsBusy(true);
    setError(null);
    try {
      await action();
    } catch (err) {
      console.warn('Lesson step failed:', err);
      setError(t.loadFailed);
    } finally {
      setIsBusy(false);
    }
  };

  const openLesson = async (load: () => Promise<TodayLesson> = fetchTodayLesson) => {
    const today = await load();
    onToday(today);
    if (!today.lesson?.question) {
      onClose();
      return;
    }
    onLessonOpened(today);
    setStep({ kind: 'lesson', today });
  };

  const openTopics = async () => {
    const { topics } = await fetchLessonPlan();
    setStep({ kind: 'topic', topics });
  };

  const keepTrial = async () => {
    const trial = loadTrial();
    if (!trial) {
      setStep({ kind: 'grade' });
      return;
    }
    try {
      const today = await claimTrial(trial);
      clearTrial();
      onToday(today);
      onTrialClaimed();
      onClose();
    } catch (err) {
      // Refused for good, so the account starts like any other.
      if (!(err instanceof ApiError) || ![400, 409, 422].includes(err.status)) throw err;
      clearTrial();
      setStep({ kind: 'grade' });
    }
  };

  const enter = () => {
    if (entry === 'grade' && pickedGrade) return pickGrade(pickedGrade);
    if (entry === 'claim') return attempt(keepTrial);
    if (entry === 'topic') return attempt(openTopics);
    if (entry === 'lesson') return attempt(openLesson);
    if (entry === 'extra') return attempt(() => openLesson(startExtraLesson));
  };
  useEffect(() => {
    // Strict mode runs effects twice, and a trial can be claimed only once.
    if (hasOpenedRef.current) return;
    hasOpenedRef.current = true;
    void enter();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const pickGrade = (grade: LessonGrade) => {
    trackEvent('lesson_grade_answered', { grade });
    if (grade === 'other' && needsAim) {
      setStep({ kind: 'aim' });
      return;
    }
    void attempt(async () => {
      const { topics } = await saveLessonPlan(grade);
      isPlanNewsRef.current = true;
      if (topics.length) setStep({ kind: 'topic', topics });
      else await openLesson();
    });
  };

  /** The aim must be saved first: the lesson's words are picked by it. */
  const planOther = (aim?: StudyAim, level?: CEFRLevel) => {
    trackEvent(aim ? 'study_aim_answered' : 'study_aim_skipped', aim ? { study_aim: aim, level } : {});
    setStep({ kind: 'grade' });
    void attempt(async () => {
      if (aim && level) await onSaveAim(aim, level);
      await saveLessonPlan('other');
      await openLesson();
    });
  };

  const pickTopic = (topicSetId: string) => {
    trackEvent('lesson_topic_chosen', { topic: topicSetId });
    void attempt(async () => {
      await saveLessonPlan('10', topicSetId);
      await openLesson();
    });
  };

  const skipGrade = () => {
    trackEvent('lesson_grade_skipped');
    onGradeSkipped();
    onClose();
  };

  /**
   * Home must know the grade first, or it would ask for it again. A second tap
   * does not wait for that.
   */
  const leave = async () => {
    if (isPlanNewsRef.current) {
      isPlanNewsRef.current = false;
      setIsBusy(true);
      await fetchTodayLesson()
        .then(onToday)
        .catch((err) => console.warn("Could not load today's lesson:", err));
    }
    if (hasLeftRef.current) return;
    hasLeftRef.current = true;
    onClose();
  };

  const skipTopic = () => {
    trackEvent('lesson_topic_skipped');
    void leave();
  };

  if (step.kind === 'lesson') {
    return (
      <LessonScreen
        key={step.today.lesson!.id}
        initial={step.today}
        track={track}
        onWordFinished={onWordFinished}
        onFinished={(today) => {
          onToday(today);
          onLessonFinished(today);
          setStep({ kind: 'end', today });
        }}
        onLeave={onClose}
      />
    );
  }

  if (step.kind === 'end') {
    return (
      <LessonEnd
        today={step.today}
        isBusy={isBusy}
        error={error}
        onClose={onClose}
        onMore={() => void attempt(() => openLesson(startExtraLesson))}
        onPickTopic={() => void attempt(openTopics)}
        onAddClassWords={() => void attempt(onAddClassWords)}
      />
    );
  }

  return (
    <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain">
      <div className={`${columnClass} min-h-full flex flex-col px-4 pb-6`}>
        <div className="h-14 shrink-0 flex items-center">
          {canLeave && (
            <button
              type="button"
              onClick={() => void leave()}
              aria-label={t.leave}
              className="-ml-2 w-11 h-11 rounded-full text-slate-500 dark:text-slate-400 flex items-center justify-center"
            >
              <X className="w-6 h-6" />
            </button>
          )}
        </div>

        {step.kind === 'loading' && (
          <div className="my-auto space-y-4 text-center">
            {isBusy && <Loader2 className="w-8 h-8 mx-auto animate-spin text-blue-600" />}
            {entry === 'claim' && isBusy && (
              <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">{t.savingTrial}</p>
            )}
            {error && (
              <button type="button" onClick={() => void enter()} className={secondaryClass}>
                {t.retry}
              </button>
            )}
          </div>
        )}
        {(step.kind === 'grade' || step.kind === 'aim') && (
          <div className="my-auto">
            <GradeChoices
              t={t}
              isBusy={isBusy}
              onPick={pickGrade}
              onLater={canLeave ? undefined : skipGrade}
            />
          </div>
        )}
        {step.kind === 'topic' && (
          <TopicChoices
            t={t}
            topics={step.topics}
            isBusy={isBusy}
            onPick={pickTopic}
            onLater={canLeave ? undefined : skipTopic}
          />
        )}
        {error && (
          <p role="alert" className="pt-4 text-center text-sm font-bold text-red-600 dark:text-red-400">
            {error}
          </p>
        )}
      </div>
      {step.kind === 'aim' && <StudyAimModal onConfirm={planOther} onSkip={() => planOther()} />}
    </div>
  );
};
