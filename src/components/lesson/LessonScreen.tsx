'use client';

import React, { useRef, useState } from 'react';
import { ApiError } from '@/lib/api/client';
import { answerLesson, fetchTodayLesson, skipLessonWord } from '@/lib/api/lesson-client';
import { LessonAnswer, LessonAnswerResult, TodayLesson } from '@/types/lesson';
import { useT } from '@/i18n';
import { LessonQuestionView } from './LessonQuestionView';

interface LessonScreenProps {
  /** With a question to ask. */
  initial: TodayLesson;
  /** Wraps every answer, so counters elsewhere can wait for it and refresh. */
  track: <T>(request: Promise<T>) => Promise<T>;
  /** A word was finished and its result has been read. */
  onWordFinished: (headword: string) => void;
  onFinished: (today: TodayLesson) => void;
  /** Left early, or the lesson is not there any more. */
  onLeave: () => void;
}

/** The Daily Lesson under way. The server grades and picks every next question. */
export const LessonScreen: React.FC<LessonScreenProps> = ({
  initial,
  track,
  onWordFinished,
  onFinished,
  onLeave,
}) => {
  const t = useT().lesson;
  const [today, setToday] = useState(initial);
  const [error, setError] = useState<string | null>(null);
  /** What follows once the learner has read the result on screen. */
  const nextRef = useRef<{ today: TodayLesson; finishedWord: string | null } | null>(null);
  const lesson = today.lesson!;
  const question = lesson.question!;

  const show = (next: TodayLesson) => {
    if (next.lesson?.question) setToday(next);
    else if (next.lesson?.finished) onFinished(next);
    else onLeave();
  };

  /** The lesson moved on elsewhere: carry on from where it is now. */
  const recover = async (err: unknown) => {
    console.warn('Lesson request failed:', err);
    const status = err instanceof ApiError ? err.status : 0;
    if (status === 401) return onLeave();
    if (status === 409 || status === 410) {
      const current = await fetchTodayLesson().catch(() => null);
      if (current) return show(current);
    }
    setError(t.sendFailed);
  };

  const answer = async (given: LessonAnswer): Promise<LessonAnswerResult | null> => {
    setError(null);
    try {
      const graded = await track(answerLesson(lesson.id, question.id, given));
      const isWordDone = (graded.today.lesson?.doneCount ?? 0) > lesson.doneCount;
      nextRef.current = {
        today: graded.today,
        finishedWord: isWordDone ? graded.word.headword : null,
      };
      return graded;
    } catch (err) {
      await recover(err);
      return null;
    }
  };

  const know = async () => {
    setError(null);
    try {
      show(await skipLessonWord(lesson.id, question.id));
    } catch (err) {
      await recover(err);
    }
  };

  const next = () => {
    const following = nextRef.current;
    if (!following) return;
    nextRef.current = null;
    if (following.finishedWord) onWordFinished(following.finishedWord);
    show(following.today);
  };

  return (
    <LessonQuestionView
      key={`${lesson.id}:${question.id}`}
      t={t}
      question={question}
      doneCount={lesson.doneCount}
      total={lesson.reviewCount + lesson.newCount}
      onAnswer={answer}
      onKnow={know}
      onNext={next}
      onLeave={onLeave}
      error={error}
    />
  );
};
