'use client';

import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, Loader2 } from 'lucide-react';
import { GradeChoices } from '@/components/lesson/GradeChoices';
import { LearntWords } from '@/components/lesson/LearntWords';
import { LessonQuestionView } from '@/components/lesson/LessonQuestionView';
import { TopicChoices } from '@/components/lesson/TopicChoices';
import { primaryClass } from '@/components/lesson/styles';
import { getMessages } from '@/i18n';
import { trackEvent } from '@/lib/analytics';
import { fetchTrial } from '@/lib/api/lesson-client';
import { soundFX } from '@/lib/audio';
import { burstConfetti } from '@/lib/celebrate';
import { APP_URL } from '@/lib/site';
import { saveTrial } from '@/lib/trial';
import { LessonAnswer, LessonAnswerResult, LessonGrade, LessonQuestion, TrialWord } from '@/types/lesson';

// The page is in Vietnamese only.
const t = getMessages('vi').lesson;

/** A theme's size; the words themselves only come once one is picked. */
const TOPIC_SIZE = 20;
const TOPICS = Object.entries(t.topics).map(([id, name]) => ({ id, name, done: 0, total: TOPIC_SIZE }));

/** A missed word comes back after this many others, as in the Daily Lesson. */
const COMES_BACK_AFTER = 3;
/** The server's limit on words answered "Tôi biết từ này". */
const MAX_KNOWN = 20;

interface Item {
  word: TrialWord;
  step: 'pick' | 'type';
  isSeen: boolean;
}

interface Run {
  grade: LessonGrade;
  topicSetId?: string;
  queue: Item[];
  learnt: TrialWord[];
  known: string[];
  /** Goes up with every question, so each one is shown fresh. */
  turn: number;
}

const toItem = (word: TrialWord): Item => ({ word, step: 'pick', isSeen: false });
const normalise = (text: string) => text.trim().replace(/\s+/g, ' ').toLowerCase();

const toQuestion = ({ word, step, isSeen }: Item, id: number): LessonQuestion => {
  const isTyping = step === 'type';
  return {
    id,
    kind: 'new',
    step,
    isFirstLook: !isSeen,
    headword: isTyping ? null : word.headword,
    ipaPronunciation: isTyping ? null : word.ipaPronunciation,
    audioUrl: null,
    meanings: [isTyping ? { ...word.meaning, example: word.blankedExample } : word.meaning],
    options: word.options,
  };
};

/**
 * Trial Lesson: the Daily Lesson's five words for a visitor with no account.
 * The page grades it, and keeps the result until the visitor signs up.
 */
export const TrialLesson: React.FC = () => {
  const [step, setStep] = useState<'grade' | 'topic' | 'lesson' | 'end'>('grade');
  const [run, setRun] = useState<Run | null>(null);
  const [isBusy, setIsBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  /** Set by an answer, shown once its result has been read. */
  const nextRef = useRef<Run | null>(null);

  // Reading a result scrolls the page down to its button; the next question
  // starts at the top of the card again.
  const cardRef = useRef<HTMLDivElement>(null);
  const turn = run?.turn;
  useEffect(() => {
    const card = cardRef.current;
    if (!card || step === 'grade') return;
    if (card.getBoundingClientRect().top < 0) card.scrollIntoView({ block: 'start' });
  }, [step, turn]);

  const start = async (grade: LessonGrade, topicSetId?: string) => {
    setIsBusy(true);
    setError(null);
    try {
      const { words } = await fetchTrial(grade, topicSetId, []);
      if (!words.length) throw new Error('The trial has no words');
      trackEvent('trial_start', { grade, ...(topicSetId ? { topic: topicSetId } : {}) });
      setRun({ grade, topicSetId, queue: words.map(toItem), learnt: [], known: [], turn: 1 });
      setStep('lesson');
    } catch (err) {
      console.warn('Could not load the trial:', err);
      setError(t.loadFailed);
    } finally {
      setIsBusy(false);
    }
  };

  const show = (next: Run) => {
    setRun(next);
    if (next.queue.length) return;
    const { grade, topicSetId, learnt, known } = next;
    saveTrial({ grade, topicSetId, known, learnt: learnt.map((word) => word.headword) });
    trackEvent('trial_complete', {
      grade,
      item_count: learnt.length,
      ...(topicSetId ? { topic: topicSetId } : {}),
    });
    void burstConfetti('big');
    soundFX.playLevelUp();
    setStep('end');
  };

  const answer = async (given: LessonAnswer): Promise<LessonAnswerResult | null> => {
    if (!run) return null;
    const [item, ...rest] = run.queue;
    const { word } = item;
    const isCorrect =
      item.step === 'pick'
        ? given.choice === word.correct
        : normalise(given.answer ?? '') === normalise(word.headword);
    const isLearnt = isCorrect && item.step === 'type';
    const again: Item = { word, step: isCorrect ? 'type' : item.step, isSeen: true };
    const queue = isLearnt
      ? rest
      : isCorrect
        ? [again, ...rest]
        : [...rest.slice(0, COMES_BACK_AFTER), again, ...rest.slice(COMES_BACK_AFTER)];
    nextRef.current = {
      ...run,
      queue,
      learnt: isLearnt ? [...run.learnt, word] : run.learnt,
      turn: run.turn + 1,
    };
    return {
      isCorrect,
      word: {
        headword: word.headword,
        ipaPronunciation: word.ipaPronunciation,
        audioUrl: null,
        meanings: [word.meaning],
      },
    };
  };

  /** "Tôi biết từ này": the next word of the list takes its place. */
  const know = async () => {
    if (!run) return;
    setError(null);
    const [item, ...rest] = run.queue;
    const known = [...run.known, item.word.headword];
    const taken = new Set([...run.learnt, ...rest.map((other) => other.word)].map((w) => w.headword));
    try {
      const { words } = await fetchTrial(run.grade, run.topicSetId, known);
      const fresh = words.find((word) => !taken.has(word.headword));
      const queue = fresh ? [toItem(fresh), ...rest] : rest;
      show({ ...run, known, queue, turn: run.turn + 1 });
    } catch (err) {
      console.warn('Could not load another word:', err);
      setError(t.loadFailed);
    }
  };

  return (
    <div
      ref={cardRef}
      className="relative scroll-mt-20 flex min-h-[560px] flex-col overflow-hidden glass rounded-[32px] text-left"
    >
      {step === 'lesson' && run && run.queue.length > 0 && (
        <LessonQuestionView
          key={run.turn}
          t={t}
          question={toQuestion(run.queue[0], run.turn)}
          doneCount={run.learnt.length}
          total={run.learnt.length + run.queue.length}
          onAnswer={answer}
          onKnow={run.known.length < MAX_KNOWN ? know : undefined}
          onNext={() => {
            if (nextRef.current) show(nextRef.current);
            nextRef.current = null;
          }}
          error={error}
        />
      )}

      {step === 'end' && run && (
        <div className="flex-1 flex flex-col gap-4 p-5">
          <h2 className="text-center text-2xl font-black text-slate-900">{t.learnt(run.learnt.length)}</h2>
          <LearntWords
            words={run.learnt.map(({ headword, meaning }) => ({ headword, meanings: [meaning] }))}
          />
          <p className="text-center text-slate-700">
            <b>{t.trialLearnt}</b> {t.tomorrow(run.learnt.length, 5)}
          </p>
          <a href={APP_URL} className={`${primaryClass} mt-auto`}>
            {t.signUp}
            <ArrowRight className="w-5 h-5" aria-hidden />
          </a>
        </div>
      )}

      {(step === 'grade' || step === 'topic') && (
        <div className="my-auto p-5">
          {step === 'grade' ? (
            <GradeChoices
              t={t}
              isBusy={isBusy}
              onPick={(grade) => (grade === '10' ? setStep('topic') : void start(grade))}
            />
          ) : (
            <TopicChoices t={t} topics={TOPICS} isBusy={isBusy} onPick={(id) => void start('10', id)} />
          )}
          {isBusy && <Loader2 className="mx-auto mt-4 w-6 h-6 animate-spin text-blue-600" aria-hidden />}
          {error && (
            <p role="alert" className="mt-4 text-center text-sm font-bold text-red-600">
              {error}
            </p>
          )}
        </div>
      )}
    </div>
  );
};
