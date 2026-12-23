'use client';

import React, { useEffect, useState } from 'react';
import { Volume2, X } from 'lucide-react';
import type { LessonMessages } from '@/i18n/messages/lesson';
import { LessonAnswer, LessonAnswerResult, LessonMeaning, LessonQuestion } from '@/types/lesson';
import { playWord, soundFX } from '@/lib/audio';
import { vibrate } from '@/lib/celebrate';
import { shownMeaning } from '@/lib/word';
import {
  cardClass,
  choiceClass,
  columnClass,
  idleClass,
  primaryClass,
  quietClass,
  rightClass,
  wrongClass,
} from './styles';

interface LessonQuestionViewProps {
  t: LessonMessages;
  /** Give the view `key={question.id}`, so nothing carries over to the next. */
  question: LessonQuestion;
  doneCount: number;
  total: number;
  /** Null when it could not be graded; the learner may then try again. */
  onAnswer: (answer: LessonAnswer) => Promise<LessonAnswerResult | null>;
  /** "Tôi biết từ này". Left out once no more words may be skipped. */
  onKnow?: () => Promise<void>;
  onNext: () => void;
  onLeave?: () => void;
  error: string | null;
}

const Headword: React.FC<{
  t: LessonMessages;
  headword: string;
  ipa: string | null;
  audioUrl: string | null;
}> = ({ t, headword, ipa, audioUrl }) => (
  <>
    <h2 lang="en" className="text-3xl font-black text-slate-900 dark:text-slate-100 break-words">
      {headword}
    </h2>
    {ipa && <p className="text-sm text-slate-500 dark:text-slate-400">{ipa}</p>}
    <button
      type="button"
      onClick={() => playWord(headword, audioUrl)}
      aria-label={t.listen}
      className="mx-auto w-12 h-12 rounded-full bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-300 flex items-center justify-center"
    >
      <Volume2 className="w-5 h-5" />
    </button>
  </>
);

const Meanings: React.FC<{ meanings: LessonMeaning[] }> = ({ meanings }) => (
  <>
    {meanings.map((meaning) => {
      const { large, small } = shownMeaning(meaning);
      return (
        <div key={meaning.definition} className="space-y-1">
          <p className="text-2xl font-extrabold leading-tight text-slate-900 dark:text-slate-100 break-words">
            {large}
          </p>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {[meaning.partOfSpeech, small].filter(Boolean).join(' · ')}
          </p>
          {meaning.example && (
            <p lang="en" className="pt-1 text-base italic text-slate-700 dark:text-slate-200">
              {meaning.example}
            </p>
          )}
        </div>
      );
    })}
  </>
);

/** One word at a time, one action per screen: see it, pick its meaning, type it. */
export const LessonQuestionView: React.FC<LessonQuestionViewProps> = ({
  t,
  question,
  doneCount,
  total,
  onAnswer,
  onKnow,
  onNext,
  onLeave,
  error,
}) => {
  const [isLooking, setIsLooking] = useState(question.isFirstLook);
  const [picked, setPicked] = useState<number | null>(null);
  const [typed, setTyped] = useState('');
  const [result, setResult] = useState<LessonAnswerResult | null>(null);
  const [isBusy, setIsBusy] = useState(false);
  const { headword, ipaPronunciation: ipa, audioUrl } = question;

  // A new word is heard as it is first seen.
  useEffect(() => {
    if (question.isFirstLook && headword) playWord(headword, audioUrl);
  }, [question.isFirstLook, headword, audioUrl]);

  const send = async (answer: LessonAnswer) => {
    if (isBusy || result) return;
    // Closes the phone keyboard, so it does not cover the result.
    (document.activeElement as HTMLElement | null)?.blur();
    setPicked(answer.choice ?? null);
    setIsBusy(true);
    const graded = await onAnswer(answer);
    setIsBusy(false);
    if (!graded) {
      setPicked(null);
      return;
    }
    setResult(graded);
    if (graded.isCorrect) soundFX.playCorrect();
    else {
      soundFX.playIncorrect();
      vibrate(60);
    }
  };

  const know = async () => {
    if (isBusy || !onKnow) return;
    setIsBusy(true);
    await onKnow();
    setIsBusy(false);
  };

  const isRight = (definition: string) =>
    !!result?.word.meanings.some((meaning) => meaning.definition === definition);

  const outcome = result && (
    <>
      <div
        role="status"
        className={`rounded-2xl border-clay px-4 py-3 font-bold ${result.isCorrect ? rightClass : wrongClass}`}
      >
        {result.isCorrect ? (
          t.correct
        ) : (
          <>
            {question.step === 'type'
              ? t.answerIs(result.word.headword)
              : `${result.word.headword}: ${shownMeaning(result.word.meanings[0]).large}`}
            <span className="block text-sm font-semibold opacity-80">{t.comesBack}</span>
          </>
        )}
      </div>
      <button type="button" autoFocus onClick={onNext} className={primaryClass}>
        {t.continue}
      </button>
    </>
  );

  // Half a word is done once its meaning has been picked.
  const percent = ((doneCount + (question.step === 'type' && question.kind === 'new' ? 0.5 : 0)) / total) * 100;

  return (
    <div className="flex-1 min-h-0 flex flex-col">
      <div className={`${columnClass} shrink-0 flex items-center gap-3 px-4 pt-3`}>
        {onLeave && (
          <button
            type="button"
            onClick={onLeave}
            aria-label={t.leave}
            className="-ml-2 w-11 h-11 rounded-full text-slate-500 dark:text-slate-400 flex items-center justify-center"
          >
            <X className="w-6 h-6" />
          </button>
        )}
        <div
          role="progressbar"
          aria-label={t.progress}
          aria-valuenow={doneCount}
          aria-valuemin={0}
          aria-valuemax={total}
          className="flex-1 h-2.5 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden"
        >
          <div
            className="h-full rounded-full bg-blue-500 transition-[width] duration-500"
            style={{ width: `${percent}%` }}
          />
        </div>
        <span className="text-sm font-bold tabular-nums text-slate-500 dark:text-slate-400">
          {doneCount}/{total}
        </span>
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain">
        <div className={`${columnClass} min-h-full flex flex-col gap-3 p-4`}>
          {isLooking && headword ? (
            <>
              <section className={`${cardClass} px-5 py-7 text-center space-y-3`}>
                <Headword t={t} headword={headword} ipa={ipa} audioUrl={audioUrl} />
                <Meanings meanings={question.meanings} />
              </section>
              <div className="mt-auto space-y-1 pt-2">
                <button
                  type="button"
                  autoFocus
                  disabled={isBusy}
                  onClick={() => {
                    soundFX.playPop();
                    setIsLooking(false);
                  }}
                  className={primaryClass}
                >
                  {t.continue}
                </button>
                {onKnow && (
                  <button type="button" disabled={isBusy} onClick={() => void know()} className={quietClass}>
                    {t.know}
                  </button>
                )}
              </div>
            </>
          ) : question.step === 'pick' && headword ? (
            <>
              <section className={`${cardClass} p-5 text-center space-y-2`}>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  {question.kind === 'review' ? t.reviewPick : t.pickMeaning}
                </p>
                <Headword t={t} headword={headword} ipa={ipa} audioUrl={audioUrl} />
              </section>
              <div className="space-y-2">
                {question.options.map((option, index) => (
                  <button
                    key={option.definition}
                    type="button"
                    disabled={isBusy || !!result}
                    onClick={() => void send({ choice: index })}
                    className={`${choiceClass} ${
                      result && isRight(option.definition)
                        ? rightClass
                        : result && picked === index
                          ? wrongClass
                          : idleClass
                    }`}
                  >
                    {option.meaningVi ?? option.definition}
                  </button>
                ))}
              </div>
              <div className="mt-auto space-y-2">{outcome}</div>
            </>
          ) : (
            <>
              <section className={`${cardClass} p-5 text-center space-y-2`}>
                <p className="text-sm text-slate-500 dark:text-slate-400">{t.typeWord}</p>
                <Meanings meanings={question.meanings} />
              </section>
              {/* Kept near the top, so a phone keyboard covers neither the
                  question nor the button. */}
              <form
                className="space-y-2"
                onSubmit={(e) => {
                  e.preventDefault();
                  if (typed.trim()) void send({ answer: typed });
                }}
              >
                <input
                  autoFocus
                  value={typed}
                  onChange={(e) => setTyped(e.target.value)}
                  readOnly={isBusy || !!result}
                  maxLength={200}
                  autoCapitalize="none"
                  autoCorrect="off"
                  autoComplete="off"
                  spellCheck={false}
                  enterKeyHint="done"
                  aria-label={t.inputLabel}
                  placeholder={t.inputLabel}
                  className={`w-full min-h-[56px] px-4 text-center text-lg font-bold rounded-2xl border-clay shadow-clay-inset focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    result ? (result.isCorrect ? rightClass : wrongClass) : idleClass
                  }`}
                />
                {!result && (
                  <>
                    <button type="submit" disabled={isBusy || !typed.trim()} className={primaryClass}>
                      {t.check}
                    </button>
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => void send({ answer: '' })}
                      className={quietClass}
                    >
                      {t.showAnswer}
                    </button>
                  </>
                )}
              </form>
              {outcome}
            </>
          )}
          {error && (
            <p role="alert" className="text-center text-sm font-bold text-red-600 dark:text-red-400">
              {error}
            </p>
          )}
        </div>
      </div>
    </div>
  );
};
