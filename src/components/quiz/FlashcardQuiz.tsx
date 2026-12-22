'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Volume2, Heart, RotateCw, ArrowLeft, ChevronLeft, ChevronRight } from 'lucide-react';
import { Word } from '@/types';
import { ReviewQuality } from '@/types/word';
import { speakWord, soundFX } from '@/lib/audio';
import { vibrate } from '@/lib/celebrate';
import { getWordMeanings, shownMeaning } from '@/lib/word';
import { MascotReaction } from '@/components/mascot/MascotReaction';
import { isTypingOrShortcut, KeyHint, RATING_KEYS } from '@/components/quiz/KeyHint';
import { tNow, useT } from '@/i18n';

interface FlashcardQuizProps {
  words: Word[];
  favorites: string[];
  onToggleFavorite: (wordId: string) => void;
  onRateWord: (word: Word, rating: ReviewQuality) => void;
  onClose: () => void;
  /** The last card was rated — not called when the run is left early. */
  onFinish?: () => void;
  /** A new account's first run: the first cards say what to do with them. */
  isFirstRun?: boolean;
}

/** How many cards of a first run carry the how-to lines. */
const COACHED_CARDS = 3;

export type FlashcardRatingId = 'forgot' | 'unsure' | 'remembered';

/**
 * Three choices on the screen, three of SM2's Quality values underneath.
 * `id` keys the label in `t.quiz.ratings`; `label` reads it in the active
 * locale at access time, for callers that have no `t` at hand.
 */
export const FLASHCARD_RATINGS: {
  quality: ReviewQuality;
  id: FlashcardRatingId;
  readonly label: string;
  className: string;
}[] = [
  {
    quality: 1,
    id: 'forgot',
    get label() {
      return tNow().quiz.ratings.forgot;
    },
    className: 'bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/30',
  },
  {
    quality: 3,
    id: 'unsure',
    get label() {
      return tNow().quiz.ratings.unsure;
    },
    className: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30',
  },
  {
    quality: 5,
    id: 'remembered',
    get label() {
      return tNow().quiz.ratings.remembered;
    },
    className: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30',
  },
];

/** How long a rating's feedback plays on the card before the next one comes in. */
const RATING_FEEDBACK_MS = 300;

type RatingFeedback = 'good' | 'ok' | 'bad';

const FEEDBACK_CLASS: Record<RatingFeedback, string> = {
  good: 'card-pop ring-4 ring-emerald-400/70',
  ok: 'ring-4 ring-amber-400/70',
  bad: 'card-shake ring-4 ring-red-400/70',
};

/** How far a finger has to travel across the card back to count as a swipe. */
const SWIPE_THRESHOLD_PX = 40;

/** `direction` is +1 paging forward, -1 back, so a slide leaves the way it came. */
const meaningSlide = {
  enter: (direction: number) => ({ x: direction >= 0 ? 48 : -48, opacity: 0 }),
  center: { x: 0, opacity: 1 },
  exit: (direction: number) => ({ x: direction >= 0 ? -48 : 48, opacity: 0 }),
};

export const FlashcardQuiz: React.FC<FlashcardQuizProps> = ({
  words,
  favorites,
  onToggleFavorite,
  onRateWord,
  onClose,
  onFinish,
  isFirstRun = false,
}) => {
  const t = useT();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  // The self-rating just given, for Memori's reaction. Rating moves straight on
  // to the next card, so it's remembered here rather than read off the card.
  const [lastRating, setLastRating] = useState<{ index: number; recalled: boolean } | null>(null);
  // Which sense of the current word the card back is showing, and which way it
  // was paged — the slide has to leave towards the side it came from.
  const [meaningIndex, setMeaningIndex] = useState(0);
  const [slideDirection, setSlideDirection] = useState(1);
  const swipeStartXRef = useRef<number | null>(null);
  // A swipe ends in a `click` on the card, which would flip it. Set while the
  // gesture paged a meaning so that click can be swallowed instead.
  const swipedRef = useRef(false);
  const reduceMotion = useReducedMotion();
  // How the card should come in on its next render: turning over (a flip) or
  // sliding in from the side (the next word).
  const entryRef = useRef<'flip' | 'next'>('next');
  const [feedback, setFeedback] = useState<RatingFeedback | null>(null);
  // One rating per card: the feedback delay must not let a double tap or a
  // held key rate the same word twice.
  const ratingLockRef = useRef(false);
  const feedbackTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => {
    if (feedbackTimerRef.current) clearTimeout(feedbackTimerRef.current);
  }, []);

  const currentWord = words[currentIndex] || words[0];
  const isCoached = isFirstRun && currentIndex < COACHED_CARDS;
  const isFavorite = favorites.includes(currentWord?.id);

  // A word can hold several senses, each with its own part of speech; the card
  // back pages through them rather than showing only the first.
  const meanings = useMemo(
    () => (currentWord ? getWordMeanings(currentWord) : []),
    [currentWord]
  );
  const hasManyMeanings = meanings.length > 1;
  // The list changes with the word, so an index from the previous card would
  // otherwise point past the end for a word with fewer senses.
  const safeMeaningIndex = Math.min(meaningIndex, Math.max(meanings.length - 1, 0));
  const currentMeaning = meanings[safeMeaningIndex];
  const shown = shownMeaning(currentMeaning);

  // Every new card starts on its primary sense.
  useEffect(() => {
    setMeaningIndex(0);
    setSlideDirection(1);
  }, [currentWord?.id]);

  // Space/Enter flips the card, 1–3 rate it once flipped, ←/→ page the senses.
  // Read through a ref so the listener is bound once and never sees stale state.
  const keyHandlerRef = useRef<(e: KeyboardEvent) => void>(() => {});
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => keyHandlerRef.current(e);
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  if (!currentWord) return null;

  keyHandlerRef.current = (e: KeyboardEvent) => {
    if (isTypingOrShortcut(e)) return;
    const onButton = (e.target as HTMLElement | null)?.tagName === 'BUTTON';
    if (!onButton && (e.key === ' ' || e.key === 'Enter')) {
      e.preventDefault();
      handleFlip();
      return;
    }
    if (!isFlipped) return;
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault();
      const direction = e.key === 'ArrowRight' ? 1 : -1;
      goToMeaning(safeMeaningIndex + direction, direction);
      return;
    }
    const index = RATING_KEYS.indexOf(e.key);
    if (index === -1) return;
    e.preventDefault();
    handleRating(FLASHCARD_RATINGS[index].quality);
  };

  const handleFlip = () => {
    if (ratingLockRef.current) return;
    soundFX.playPaperFlip();
    vibrate(8);
    entryRef.current = 'flip';
    setIsFlipped(!isFlipped);
  };

  const goToMeaning = (nextIndex: number, direction: number) => {
    if (nextIndex < 0 || nextIndex >= meanings.length || nextIndex === safeMeaningIndex) return;
    soundFX.playPop();
    setSlideDirection(direction);
    setMeaningIndex(nextIndex);
  };

  const handleMeaningTouchStart = (e: React.TouchEvent) => {
    swipeStartXRef.current = e.touches[0]?.clientX ?? null;
    swipedRef.current = false;
  };

  const handleMeaningTouchEnd = (e: React.TouchEvent) => {
    const startX = swipeStartXRef.current;
    swipeStartXRef.current = null;
    if (startX === null || !hasManyMeanings) return;

    const deltaX = (e.changedTouches[0]?.clientX ?? startX) - startX;
    if (Math.abs(deltaX) < SWIPE_THRESHOLD_PX) return;

    swipedRef.current = true;
    if (deltaX < 0) goToMeaning(safeMeaningIndex + 1, 1);
    else goToMeaning(safeMeaningIndex - 1, -1);
  };

  const handleRating = (rating: ReviewQuality) => {
    if (ratingLockRef.current) return;
    ratingLockRef.current = true;
    onRateWord(currentWord, rating);
    setLastRating({ index: currentIndex, recalled: rating >= 3 });

    // The card answers the rating (shake, nod or pop) before the next one.
    const kind: RatingFeedback = rating >= 5 ? 'good' : rating >= 3 ? 'ok' : 'bad';
    setFeedback(kind);
    vibrate(kind === 'bad' ? [30, 50, 30] : 12);

    const advance = () => {
      ratingLockRef.current = false;
      setFeedback(null);
      entryRef.current = 'next';
      setIsFlipped(false);
      if (currentIndex < words.length - 1) {
        setCurrentIndex((prev) => prev + 1);
      } else {
        onFinish?.();
        onClose();
      }
    };
    if (reduceMotion) advance();
    else feedbackTimerRef.current = setTimeout(advance, RATING_FEEDBACK_MS);
  };

  const handleAudio = (e: React.MouseEvent) => {
    e.stopPropagation();
    speakWord(currentWord.word);
  };

  const handleFav = (e: React.MouseEvent) => {
    e.stopPropagation();
    onToggleFavorite(currentWord.id);
  };

  const progressPercentage = Math.round(((currentIndex + 1) / words.length) * 100);

  return (
    <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain flex flex-col justify-between px-4 md:px-8 py-5 pb-8 bg-slate-50 dark:bg-slate-900 animate-fadeIn">
      <MascotReaction
        result={lastRating ? (lastRating.recalled ? 'correct' : 'wrong') : null}
        questionKey={lastRating?.index ?? -1}
      />
      {/* Top Header & Progress Bar */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>

          <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
            {t.quiz.progress(currentIndex + 1, words.length)}
          </span>

          <button
            onClick={handleFav}
            className="p-2 rounded-full hover:bg-slate-200 dark:hover:bg-slate-800 text-red-500"
          >
            <Heart
              className={`w-5 h-5 ${isFavorite ? "fill-red-500 text-red-500" : "text-slate-400"}`}
            />
          </button>
        </div>

        {/* Progress Bar */}
        <div className="w-full bg-slate-200 dark:bg-slate-800 h-3 rounded-full overflow-hidden shadow-clay-inset border-2 border-slate-300 dark:border-slate-700">
          <div
            className="bg-emerald-500 h-full transition-all duration-300 rounded-full"
            style={{ width: `${progressPercentage}%` }}
          />
        </div>
      </div>

      {/* Flashcard — same layout as the SRS review card */}
      <div className="my-auto py-3 perspective-1000">
        <motion.div
          // Remounted per word and per side: a new word slides in, a flip
          // turns the card in from its edge on a spring.
          key={`${currentIndex}-${isFlipped ? 'back' : 'front'}`}
          initial={
            reduceMotion
              ? false
              : entryRef.current === 'next'
              ? { x: 56, opacity: 0, rotate: 3 }
              : { rotateY: isFlipped ? -90 : 90, scale: 0.97 }
          }
          animate={{ x: 0, opacity: 1, rotate: 0, rotateY: 0, scale: 1 }}
          transition={{ type: 'spring', stiffness: 320, damping: 24 }}
          onClick={() => {
            // A swipe across the meanings ends as a click here; paging a
            // sense must not also flip the card back to the front.
            if (swipedRef.current) {
              swipedRef.current = false;
              return;
            }
            handleFlip();
          }}
          className={`w-full min-h-[300px] sm:min-h-[340px] rounded-[28px] p-6 bg-white dark:bg-slate-800 border-clay border-blue-200 dark:border-slate-700 shadow-clay-lg flex flex-col justify-between cursor-pointer relative transition-shadow duration-200 ${
            feedback ? FEEDBACK_CLASS[feedback] : ''
          }`}
        >
          {/* FRONT */}
          <div
            className={`flex-1 flex flex-col justify-between backface-hidden ${isFlipped ? "hidden" : "flex"}`}
          >
            <div className="flex justify-between items-center">
              <span className="text-xs font-bold px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 border-clay border-emerald-300 dark:border-emerald-800">
                Flashcard • {currentWord.category}
              </span>
              <span className="text-xs text-slate-400 font-medium flex items-center gap-1">
                <RotateCw className="w-3.5 h-3.5" /> {t.quiz.tapToFlip}
              </span>
            </div>

            <div className="text-center my-auto py-6">
              <h2 className="text-3xl md:text-4xl font-black text-slate-900 dark:text-slate-100 tracking-tight">
                {currentWord.word}
              </h2>
              <p className="text-sm font-mono text-slate-500 mt-2">
                {currentWord.ipa}
              </p>

              <button
                onClick={handleAudio}
                className="mt-4 px-4 py-2.5 rounded-full bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 hover:bg-blue-100 dark:hover:bg-blue-900/60 inline-flex items-center gap-2 text-xs font-bold transition-colors"
              >
                <Volume2 className="w-4 h-4" /> {t.quiz.listen}
              </button>
            </div>

            <div className="text-center my-auto py-6">
              {hasManyMeanings && (
                <span className="inline-block mt-3 text-[11px] font-extrabold px-2.5 py-0.5 rounded-full bg-purple-50 dark:bg-purple-950/60 text-purple-600 dark:text-purple-300 border-2 border-purple-200 dark:border-purple-900">
                  {t.quiz.meaningsToReview(meanings.length)}
                </span>
              )}
            </div>

            <div className="text-center text-xs text-slate-400 font-medium">
              {t.quiz.recallFirst}
            </div>
          </div>

          {/* BACK */}
          <div
            className={`flex-1 flex flex-col justify-between backface-hidden ${
              isFlipped ? "flex" : "hidden"
            }`}
          >
            <div className="flex justify-between items-center gap-2">
              <span className="text-xs font-bold px-3 py-1 rounded-full bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 border-clay border-blue-300 dark:border-blue-800">
                {t.quiz.meaningAndExample}
              </span>
              <div className="flex items-center gap-1">
                {hasManyMeanings && (
                  <span className="text-[11px] font-extrabold text-slate-500 dark:text-slate-400 whitespace-nowrap">
                    {t.quiz.meaningOf(safeMeaningIndex + 1, meanings.length)}
                  </span>
                )}
                <button
                  onClick={handleAudio}
                  className="p-2 rounded-full text-blue-600 hover:bg-blue-50 dark:hover:bg-slate-700"
                >
                  <Volume2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Meanings slider — one sense at a time, swipe or arrows to page */}
            <div
              className="my-auto py-2"
              onTouchStart={handleMeaningTouchStart}
              onTouchEnd={handleMeaningTouchEnd}
            >
              <div className="min-h-[132px] flex items-center overflow-hidden">
                <AnimatePresence
                  mode="wait"
                  custom={slideDirection}
                  initial={false}
                >
                  <motion.div
                    key={safeMeaningIndex}
                    custom={slideDirection}
                    variants={meaningSlide}
                    initial="enter"
                    animate="center"
                    exit="exit"
                    transition={{ duration: 0.18, ease: "easeOut" }}
                    className="w-full text-center space-y-2.5"
                  >
                    {currentMeaning?.pos && (
                      <span className="inline-block text-[11px] font-extrabold px-2.5 py-0.5 rounded-full bg-purple-50 dark:bg-purple-950/60 text-purple-600 dark:text-purple-300 border-2 border-purple-200 dark:border-purple-900">
                        {currentMeaning.pos}
                      </span>
                    )}
                    <h3 className="text-2xl md:text-3xl font-black text-emerald-600 dark:text-emerald-400">
                      {shown.large}
                    </h3>
                    {shown.small && (
                      <p className="text-sm text-slate-500 dark:text-slate-400">
                        {shown.small}
                      </p>
                    )}
                    {currentMeaning?.example && (
                      <p className="text-xs text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/40 p-2 rounded-lg border-blue-100">
                        <span className="font-bold">{t.quiz.example}</span>{" "}
                        <span className="italic">
                          "{currentMeaning.example}"
                        </span>
                      </p>
                    )}
                  </motion.div>
                </AnimatePresence>
              </div>

              {hasManyMeanings && (
                <div className="flex items-center justify-center gap-3 pt-3">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      goToMeaning(safeMeaningIndex - 1, -1);
                    }}
                    disabled={safeMeaningIndex === 0}
                    aria-label={t.quiz.previousMeaning}
                    className="p-1.5 rounded-full bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-300 disabled:opacity-40 hover:bg-slate-200 dark:hover:bg-slate-700 active:scale-95 transition-all"
                  >
                    <ChevronLeft className="w-4 h-4 stroke-[3]" />
                  </button>

                  <div className="flex items-center gap-1.5">
                    {meanings.map((meaning, index) => (
                      <button
                        key={`${meaning.pos}-${index}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          goToMeaning(index, index > safeMeaningIndex ? 1 : -1);
                        }}
                        aria-label={t.quiz.meaningN(index + 1)}
                        className={`h-2 rounded-full transition-all ${
                          index === safeMeaningIndex
                            ? "w-5 bg-emerald-500"
                            : "w-2 bg-slate-300 dark:bg-slate-600"
                        }`}
                      />
                    ))}
                  </div>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      goToMeaning(safeMeaningIndex + 1, 1);
                    }}
                    disabled={safeMeaningIndex === meanings.length - 1}
                    aria-label={t.quiz.nextMeaning}
                    className="p-1.5 rounded-full bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-300 disabled:opacity-40 hover:bg-slate-200 dark:hover:bg-slate-700 active:scale-95 transition-all"
                  >
                    <ChevronRight className="w-4 h-4 stroke-[3]" />
                  </button>
                </div>
              )}

              {currentWord.mnemonic && (
                <p className="text-xs text-center text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40 p-2 mt-3 rounded-lg border-clay border-amber-300">
                  {t.quiz.mnemonic(currentWord.mnemonic)}
                </p>
              )}
            </div>
          </div>
        </motion.div>
      </div>

      {/* Bottom Action Controls */}
      {!isFlipped ? (
        <div className="space-y-2 pt-2">
          {isCoached && (
            <p className="text-center text-[11px] font-semibold text-blue-700 dark:text-blue-300">
              {t.quiz.coachFront}
            </p>
          )}
          <button
            onClick={handleFlip}
            className="w-full py-4 rounded-2xl bg-blue-600 border-clay border-blue-400 hover:from-blue-700 hover:to-indigo-700 text-white font-extrabold text-sm shadow-clay-lg active:scale-[0.97] active:shadow-clay-inset transition-all flex items-center justify-center gap-2"
          >
            <RotateCw className="w-4 h-4" />
            <span>{t.quiz.showAnswer}</span>
            <KeyHint>Space</KeyHint>
          </button>
        </div>
      ) : (
        <div className="space-y-2 pt-2">
          <div className="text-center text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
            {t.quiz.howWell}
            {hasManyMeanings && t.quiz.appliesToAll(meanings.length)}
            {isCoached && (
              <span className="block mt-0.5 font-medium text-blue-700 dark:text-blue-300">
                {t.quiz.coachRate}
              </span>
            )}
          </div>
          <div className="grid grid-cols-3 gap-2">
            {FLASHCARD_RATINGS.map(({ quality, id, className }, index) => (
              <button
                key={quality}
                type="button"
                onClick={() => handleRating(quality)}
                className={`py-4 rounded-2xl font-extrabold text-sm border-2 active:scale-95 transition-all flex items-center justify-center gap-2 ${className}`}
              >
                {t.quiz.ratings[id]}
                <KeyHint>{RATING_KEYS[index]}</KeyHint>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
