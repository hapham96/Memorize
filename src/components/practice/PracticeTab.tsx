'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  BookText,
  ChevronDown,
  ChevronRight,
  Heart,
  Info,
  Link2,
  Loader2,
  Play,
  Plus,
  RotateCcw,
  Sparkles,
  Swords,
} from 'lucide-react';
import { UserWordListItem, VocabularySet, Word } from '@/types';
import { PracticeChoices, PracticeMode, PracticeSitting } from '@/types/practice';
import { fetchPracticeChoices, fetchPracticeSitting, startPractice } from '@/lib/api/practice-client';
import { getUserWordLibrary } from '@/lib/api/word-client';
import { ApiError } from '@/lib/api/client';
import { soundFX } from '@/lib/audio';
import { trackEvent } from '@/lib/analytics';
import { SavedChains } from '@/components/chain/SavedChains';
import { MAX_CHAIN_WORDS, chainErrorText, suggestChainWords } from '@/lib/api/chain-client';
import { XuPrices } from '@/lib/api/wallet-client';
import { ChainStart } from '@/types/chain';
import { useT } from '@/i18n';
import { StoriesSection } from '@/components/story/StoriesSection';
import { StoryStart } from '@/types/story';
import { EMPTY_SELECTION, WordPicker, WordSelection, isWordChosen } from './WordPicker';

/** 'menu' is the list of the activities; the rest are the screens behind it. */
export type PracticeSection = 'menu' | 'words' | 'chains' | 'stories';

interface PracticeTabProps {
  /** Held by the page, so closing a chain comes back to the same section. */
  section: PracticeSection;
  onChangeSection: (section: PracticeSection) => void;
  allWords: Word[];
  vocabularySets: VocabularySet[];
  favorites: string[];
  onOpenSitting: (sitting: PracticeSitting) => void;
  onOpenBattle: () => void;
  onOpenAddWord: () => void;
  /** The Suggested Words to pick from. */
  onGetStarterWords: () => void;
  onOpenChain: (start: ChainStart) => void;
  onOpenStory: (start: StoryStart) => void;
  /** Null while xu is switched off. */
  prices: XuPrices | null;
  /** A review run of the words waiting for one; resolves to why none started. */
  onStartReview: () => Promise<string | null>;
  /** Resolves once the answers still on their way to the server have arrived. */
  whenSaved: () => Promise<unknown>;
}

/** Easy to hard; labels and hints live in the `practice` messages. */
const MODES: { id: PracticeMode; needsChoices?: boolean }[] = [
  { id: 'flashcard' },
  { id: 'multiple_choice', needsChoices: true },
  { id: 'match', needsChoices: true },
  { id: 'listening' },
  { id: 'fill_in_blank' },
  { id: 'typing' },
];

/** Fewer than this is too few to make choices from. */
const MIN_WORDS_TO_PRACTISE = 4;

const sectionClass =
  'rounded-card p-4 bg-white dark:bg-slate-800 border-clay border-blue-200 dark:border-slate-700 shadow-clay-sm space-y-3';
const titleClass = 'text-sm font-extrabold text-slate-900 dark:text-slate-100';

const mainButtonClass =
  'w-full py-4 rounded-2xl bg-blue-600 border-clay border-blue-400 text-white font-extrabold shadow-clay-lg flex items-center justify-center gap-2 active:scale-[0.98] disabled:opacity-40 transition-all';
const secondButtonClass =
  'w-full py-3 rounded-2xl bg-white dark:bg-slate-800 border-2 border-blue-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-extrabold text-sm flex items-center justify-center gap-2 active:scale-[0.98] transition-all';

const chipClass = (isActive: boolean) =>
  `flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-bold border-2 transition-all disabled:opacity-40 ${
    isActive
      ? 'bg-blue-600 text-white border-blue-400 shadow-clay-sm'
      : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-600'
  }`;

export const PracticeTab: React.FC<PracticeTabProps> = ({
  section,
  onChangeSection,
  allWords,
  vocabularySets,
  favorites,
  onOpenSitting,
  onOpenBattle,
  onOpenAddWord,
  onGetStarterWords,
  onStartReview,
  whenSaved,
  onOpenChain,
  onOpenStory,
  prices,
}) => {
  const tp = useT().practice;
  const ts = useT().story;
  const [items, setItems] = useState<UserWordListItem[] | null>(null);
  const [choices, setChoices] = useState<PracticeChoices | null>(null);
  const [areChoicesSettled, setChoicesSettled] = useState(false);
  const [unfinished, setUnfinished] = useState<PracticeSitting | null>(null);
  const [selection, setSelection] = useState<WordSelection>(EMPTY_SELECTION);
  /** null is "Tự động". */
  const [modes, setModes] = useState<PracticeMode[] | null>(null);
  /** "Tự chọn từ": the chain section shows its own word picker. */
  const [isPickingChain, setPickingChain] = useState(false);
  /** Kept apart from what was ticked for practising. */
  const [chainSelection, setChainSelection] = useState<WordSelection>(EMPTY_SELECTION);
  const [showModes, setShowModes] = useState(false);
  // The chip last tapped, whose explanation shows under the chips; null is "Tự động".
  const [describedMode, setDescribedMode] = useState<PracticeMode | null>(null);
  const [showMissedHelp, setShowMissedHelp] = useState(false);
  const [isAsking, setIsAsking] = useState(false);
  const [isStarting, setIsStarting] = useState(false);
  const [isSuggesting, setIsSuggesting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // Read through a ref so a new array identity does not reload the screen.
  const latestRef = useRef({ allWords, vocabularySets });
  latestRef.current = { allWords, vocabularySets };
  const whenSavedRef = useRef(whenSaved);
  whenSavedRef.current = whenSaved;

  useEffect(() => {
    let isCurrent = true;
    const { allWords: words, vocabularySets: sets } = latestRef.current;

    getUserWordLibrary({ fallbacks: words, vocabularySets: sets })
      .then((library) => {
        if (isCurrent) setItems(library.items.filter((item) => /^\d+$/.test(String(item.word.id))));
      })
      .catch((err) => {
        console.warn('Could not load words for practice:', err);
        if (isCurrent) setError(tp.errors.loadLibrary);
      });
    // Waits, so a run just closed is not still counted as waiting for review.
    whenSavedRef
      .current()
      .then(fetchPracticeChoices)
      .then((next) => isCurrent && setChoices(next))
      .catch((err) => console.warn('Could not load practice choices:', err))
      .finally(() => isCurrent && setChoicesSettled(true));
    fetchPracticeSitting()
      .then((sitting) => isCurrent && setUnfinished(sitting))
      .catch((err) => {
        console.warn('Could not restore the practice sitting:', err);
        if (isCurrent) {
          setError(tp.errors.restoreSitting);
        }
      });

    return () => {
      isCurrent = false;
    };
    // `allWords.length`: a word added while the tab is open belongs in the list.
  }, [allWords.length]);

  const shortcuts = { favorites, oftenMissedIds: choices?.oftenMissedIds ?? [] };
  // Words waiting for review are not listed: their meaning would be read just
  // before it is asked for.
  const reviewDue = new Set(choices?.reviewDueIds ?? []);
  const practisable = (items ?? []).filter((item) => !reviewDue.has(Number(item.word.id)));
  const chosen = practisable.filter((item) => isWordChosen(selection, item, shortcuts));
  const chosenCount = chosen.length;
  const chainWords = practisable.filter((item) => isWordChosen(chainSelection, item, shortcuts));
  const canChain = chainWords.length > 0 && chainWords.length <= MAX_CHAIN_WORDS;
  const canStart = chosenCount > 0 && (modes === null || modes.length > 0) && !isStarting;

  /**
   * A chain without picking: one weak word (often missed, else still being
   * learnt, else any), and the AI finds what links to it.
   */
  const suggestChain = async () => {
    const missed = practisable.filter((item) =>
      shortcuts.oftenMissedIds.includes(Number(item.word.id)),
    );
    const learning = practisable.filter((item) => item.state === 'learning');
    const pool = missed.length ? missed : learning.length ? learning : practisable;
    const seed = pool[Math.floor(Math.random() * pool.length)];
    if (!seed) return;

    soundFX.playPop();
    setError(null);
    setIsSuggesting(true);
    const word = { userWordId: Number(seed.word.id), headword: seed.word.word };
    try {
      const suggested = await suggestChainWords([word.userWordId]);
      onOpenChain({ kind: 'new', words: [word], suggested });
    } catch (err) {
      console.warn('Could not suggest a chain:', err);
      setError(chainErrorText(err));
      setIsSuggesting(false);
    }
  };

  const resume = () => {
    if (!unfinished) return;
    soundFX.playPop();
    onOpenSitting(unfinished);
  };

  const begin = async () => {
    setError(null);
    setIsStarting(true);
    try {
      const sitting = await startPractice({
        vocabularySetIds: Array.from(selection.setIds),
        userWordIds: Array.from(selection.wordIds),
        excludedUserWordIds: Array.from(selection.excludedIds),
        favorites: selection.favorites,
        oftenMissed: selection.oftenMissed,
        ...(modes ? { modes } : {}),
      });
      trackEvent('practice_start', {
        mode_choice: modes ? 'manual' : 'auto',
        item_count: sitting.wordCount,
      });
      onOpenSitting(sitting);
    } catch (err) {
      console.error('API startPractice error:', err);
      setError(
        err instanceof ApiError && err.status === 422
          ? tp.errors.noPractisable
          : tp.errors.cannotStart,
      );
      setIsStarting(false);
    }
  };

  /** Asks first when there is a sitting to carry on, maybe from another device. */
  const handleStart = async () => {
    soundFX.playPop();
    setIsStarting(true);
    const current = await fetchPracticeSitting().catch(() => null);
    setUnfinished(current);
    if (current) {
      setIsAsking(true);
      setIsStarting(false);
      return;
    }
    await begin();
  };

  const review = async () => {
    soundFX.playPop();
    setError(null);
    setIsStarting(true);
    const message = await onStartReview();
    if (!message) return;
    setError(message);
    setIsStarting(false);
    // The count may be out of date, e.g. reviewed on another device.
    fetchPracticeChoices()
      .then(setChoices)
      .catch((err) => console.warn('Could not load practice choices:', err));
  };

  const makeChain = () => {
    soundFX.playPop();
    onOpenChain({
      kind: 'new',
      words: chainWords.map((item) => ({
        userWordId: Number(item.word.id),
        headword: item.word.word,
      })),
    });
  };

  const leaveChainPicking = () => {
    setPickingChain(false);
    setChainSelection(EMPTY_SELECTION);
  };

  const toggleMode = (mode: PracticeMode) =>
    setModes((prev) => {
      const next = prev?.includes(mode) ? prev.filter((m) => m !== mode) : [...(prev ?? []), mode];
      // Nothing ticked is "Tự động".
      return next.length ? next : null;
    });

  const hasNoWords = items?.length === 0;
  const isChainPicker = section === 'chains' && isPickingChain;
  const needsMoreWords = items !== null && items.length < MIN_WORDS_TO_PRACTISE;
  const hasActionBar =
    ((section === 'words' && !needsMoreWords) || isChainPicker) && !hasNoWords && items !== null;

  const emptyLibrary = (
    <div className={`${sectionClass} flex flex-col items-center`}>
      <p className={titleClass}>{tp.emptyLibrary}</p>
      <button type="button" onClick={onOpenAddWord} className={chipClass(true)}>
        <Plus className="w-3.5 h-3.5" /> {tp.addNewWord}
      </button>
    </div>
  );

  const errorLine = error && (
    <p role="alert" className="text-xs font-bold text-amber-600 dark:text-amber-400 text-center">
      {error}
    </p>
  );

  const tooFewWords = (
    <div className={`${sectionClass} flex flex-col items-center text-center`}>
      <p className={titleClass}>
        {hasNoWords
          ? tp.needAtLeast(MIN_WORDS_TO_PRACTISE)
          : tp.addMore(MIN_WORDS_TO_PRACTISE - (items?.length ?? 0))}
      </p>
      <div className="flex flex-wrap justify-center gap-2">
        {hasNoWords && (
          <button type="button" onClick={onGetStarterWords} className={chipClass(true)}>
            <Sparkles className="w-3.5 h-3.5" /> {tp.getStarterWords}
          </button>
        )}
        <button type="button" onClick={onOpenAddWord} className={chipClass(!hasNoWords)}>
          <Plus className="w-3.5 h-3.5" /> {tp.addWord}
        </button>
      </div>
    </div>
  );

  const wordCard = (
    title: string,
    selection: WordSelection,
    setSelection: (next: WordSelection) => void,
  ) => (
    <section className={sectionClass}>
      <h3 className={titleClass}>{title}</h3>
      <div className="flex flex-wrap gap-1.5">
        <button
          type="button"
          aria-pressed={selection.favorites}
          onClick={() => {
            // Ticking the chip brings back favorites unticked earlier.
            const excludedIds = new Set(selection.excludedIds);
            if (!selection.favorites) favorites.forEach((id) => excludedIds.delete(Number(id)));
            setSelection({ ...selection, excludedIds, favorites: !selection.favorites });
          }}
          className={chipClass(selection.favorites)}
        >
          <Heart className="w-3.5 h-3.5" /> {tp.favorites}
          {choices && <span className="opacity-70">{choices.favoriteCount}</span>}
        </button>
        <button
          type="button"
          aria-pressed={selection.oftenMissed}
          disabled={!choices?.oftenMissedCount && !selection.oftenMissed}
          onClick={() => {
            const excludedIds = new Set(selection.excludedIds);
            if (!selection.oftenMissed) {
              shortcuts.oftenMissedIds.forEach((id) => excludedIds.delete(id));
            }
            setSelection({ ...selection, excludedIds, oftenMissed: !selection.oftenMissed });
          }}
          className={chipClass(selection.oftenMissed)}
        >
          {tp.oftenMissed}
          {choices && <span className="opacity-70">{choices.oftenMissedCount}</span>}
        </button>
        {Boolean(choices?.oftenMissedCount) && (
          <button
            type="button"
            aria-label={tp.oftenMissedWhat}
            aria-expanded={showMissedHelp}
            onClick={() => setShowMissedHelp(!showMissedHelp)}
            className={chipClass(false)}
          >
            <Info className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
      {/* Said out loud: a right answer does not take a word off the list. */}
      {showMissedHelp && (
        <p className="text-xs text-slate-500 dark:text-slate-400">
          {tp.oftenMissedHelp}
        </p>
      )}
      {items === null || !areChoicesSettled ? (
        !error && <Loader2 className="w-5 h-5 animate-spin text-blue-600 mx-auto" />
      ) : (
        <WordPicker
          items={practisable}
          vocabularySets={vocabularySets}
          shortcuts={shortcuts}
          selection={selection}
          onChange={setSelection}
        />
      )}
    </section>
  );

  const wordsSection = (
    <>
      {unfinished && (
        <button
          type="button"
          onClick={resume}
          className="w-full flex items-center gap-3 p-4 rounded-card bg-emerald-600 border-clay border-emerald-400 text-white shadow-clay-lg text-left active:scale-[0.98] transition-all"
        >
          <RotateCcw className="w-6 h-6 shrink-0" />
          <span>
            <span className="block font-extrabold">{tp.resumeTitle}</span>
            <span className="block text-xs text-emerald-100">
              {tp.resumeDetail(unfinished.wordCount, unfinished.round.number)}
            </span>
          </span>
        </button>
      )}

      {reviewDue.size > 0 && (
        <button
          type="button"
          onClick={() => void review()}
          disabled={isStarting}
          className="w-full flex items-center justify-between gap-2 p-4 rounded-card bg-amber-50 dark:bg-amber-500/10 border-clay border-amber-300 text-left text-sm font-extrabold text-amber-800 dark:text-amber-300 active:scale-[0.98] transition-all"
        >
          <span>{tp.reviewWaiting(reviewDue.size)}</span>
          <span>{tp.reviewNow}</span>
        </button>
      )}

      {needsMoreWords ? (
        tooFewWords
      ) : (
        <>
          {wordCard(tp.chooseWords, selection, setSelection)}

          <section className={sectionClass}>
            <button
              type="button"
              aria-expanded={showModes}
              onClick={() => setShowModes(!showModes)}
              className="w-full flex items-center gap-2 text-left"
            >
              <span className={titleClass}>{tp.howToPractise}</span>
              <span className="ml-auto text-xs font-bold text-slate-500 dark:text-slate-400">
                {modes ? tp.modeCount(modes.length) : tp.autoChip}
              </span>
              {showModes ? (
                <ChevronDown className="w-4 h-4 text-slate-500" />
              ) : (
                <ChevronRight className="w-4 h-4 text-slate-500" />
              )}
            </button>
            {showModes && (
              <>
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  aria-pressed={modes === null}
                  onClick={() => {
                    setModes(null);
                    setDescribedMode(null);
                  }}
                  className={chipClass(modes === null)}
                >
                  {tp.autoChip}
                </button>
                {MODES.map((mode) => (
                  <button
                    key={mode.id}
                    type="button"
                    aria-pressed={modes?.includes(mode.id) ?? false}
                    disabled={mode.needsChoices && choices !== null && !choices.canChoose}
                    onClick={() => {
                      toggleMode(mode.id);
                      setDescribedMode(mode.id);
                    }}
                    title={tp.modes[mode.id].hint}
                    className={chipClass(modes?.includes(mode.id) ?? false)}
                  >
                    {tp.modes[mode.id].label}
                  </button>
                ))}
              </div>
              <p
                aria-live="polite"
                className="text-xs leading-relaxed text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-900/60 rounded-xl px-3 py-2"
              >
                {describedMode ? (
                  <>
                    <span className="font-extrabold text-slate-800 dark:text-slate-100">
                      {tp.modes[describedMode].label}:
                    </span>{' '}
                    {tp.modes[describedMode].hint}
                  </>
                ) : (
                  <>
                    <span className="font-extrabold text-slate-800 dark:text-slate-100">{tp.autoLabel}</span>{' '}
                    {tp.autoModeHint}
                  </>
                )}
              </p>
              {choices && !choices.canChoose && (
                <p className="text-xs text-slate-400">{tp.needsFourWords}</p>
              )}
              </>
            )}
          </section>
        </>
      )}
    </>
  );

  const chainPicker = wordCard(
    tp.chooseChainWords(MAX_CHAIN_WORDS),
    chainSelection,
    setChainSelection,
  );

  const chainsSection = hasNoWords ? (
    emptyLibrary
  ) : isPickingChain ? (
    chainPicker
  ) : (
    <>
      <button
        type="button"
        disabled={isSuggesting || !areChoicesSettled || !practisable.length}
        onClick={() => void suggestChain()}
        className={mainButtonClass}
      >
        {isSuggesting ? (
          <Loader2 className="w-5 h-5 animate-spin" />
        ) : (
          <Sparkles className="w-5 h-5" />
        )}
        {isSuggesting ? tp.findingWords : tp.suggestChain}
        {!isSuggesting && prices?.chainWords ? tp.xuPrice(prices.chainWords) : ''}
      </button>
      <button
        type="button"
        onClick={() => setPickingChain(true)}
        className={secondButtonClass}
      >
        {tp.pickWordsMyself}
      </button>
      <SavedChains onOpen={(chainId) => onOpenChain({ kind: 'saved', chainId })} />
    </>
  );

  const openSection = (next: PracticeSection) => {
    soundFX.playPop();
    leaveChainPicking();
    setError(null);
    onChangeSection(next);
  };

  const goBack = () => {
    if (isChainPicker) leaveChainPicking();
    else openSection('menu');
  };

  const menuRow = (
    icon: React.ReactNode,
    iconClass: string,
    title: string,
    subtitle: string,
    onClick: () => void,
  ) => (
    <button
      type="button"
      onClick={onClick}
      // Not sectionClass: its space-y-3 puts a top margin on the text and the
      // chevron, which pushes them below the icon's middle.
      className="w-full rounded-card p-4 bg-white dark:bg-slate-800 border-clay border-blue-200 dark:border-slate-700 shadow-clay-sm flex items-center gap-3 text-left active:scale-[0.98] transition-all"
    >
      <span
        className={`w-12 h-12 shrink-0 rounded-2xl text-white flex items-center justify-center ${iconClass}`}
      >
        {icon}
      </span>
      <span className="flex-1 min-w-0">
        <span className="block font-extrabold text-slate-900 dark:text-slate-100">{title}</span>
        <span className="block text-xs text-slate-500 dark:text-slate-400">{subtitle}</span>
      </span>
      <ChevronRight className="w-5 h-5 shrink-0 text-slate-400" />
    </button>
  );

  const menuSection = (
    <>
      {unfinished && (
        <button
          type="button"
          onClick={resume}
          className="w-full flex items-center gap-3 p-4 rounded-card bg-emerald-600 border-clay border-emerald-400 text-white shadow-clay-lg text-left active:scale-[0.98] transition-all"
        >
          <RotateCcw className="w-6 h-6 shrink-0" />
          <span>
            <span className="block font-extrabold">{tp.resumeTitle}</span>
            <span className="block text-xs text-emerald-100">
              {tp.resumeDetail(unfinished.wordCount, unfinished.round.number)}
            </span>
          </span>
        </button>
      )}

      {menuRow(
        <BookOpen className="w-6 h-6" />,
        'bg-blue-600',
        tp.sections.words,
        items === null
          ? tp.menu.wordsLoading
          : needsMoreWords
            ? tp.needAtLeast(MIN_WORDS_TO_PRACTISE)
            : tp.menu.wordsReady(practisable.length),
        () => openSection('words'),
      )}
      {menuRow(
        <Link2 className="w-6 h-6" />,
        'bg-violet-500',
        tp.sections.chains,
        tp.menu.chainsSubtitle,
        () => openSection('chains'),
      )}
      {menuRow(
        <BookText className="w-6 h-6" />,
        'bg-amber-500',
        ts.name,
        ts.menuSubtitle,
        () => openSection('stories'),
      )}
      {menuRow(
        <Swords className="w-6 h-6" />,
        'bg-rose-500',
        tp.menu.battle,
        tp.menu.battleSubtitle,
        () => {
          soundFX.playPop();
          onOpenBattle();
        },
      )}
    </>
  );

  return (
    <div className="flex-1 min-h-0 flex flex-col animate-fadeIn">
      <div className="shrink-0 px-4 md:px-8 pt-4">
        {section === 'menu' ? (
          <h2 className="text-lg font-extrabold text-slate-900 dark:text-slate-100">{tp.title}</h2>
        ) : (
          <button
            type="button"
            onClick={goBack}
            className="flex items-center gap-2 text-lg font-extrabold text-slate-900 dark:text-slate-100"
          >
            <ArrowLeft className="w-5 h-5" />
            {isChainPicker ? tp.chainPickerTitle : tp.sections[section]}
          </button>
        )}
      </div>

      <div
        className={`flex-1 min-h-0 overflow-y-auto overscroll-contain px-4 md:px-8 py-4 space-y-4 ${
          hasActionBar ? '' : 'pb-28 lg:pb-8'
        }`}
      >
        {section === 'words' ? (
          wordsSection
        ) : section === 'chains' ? (
          chainsSection
        ) : section === 'stories' ? (
          // Until the library is read there is no telling how many words there are.
          items && (
            <StoriesSection
              wordCount={items.length}
              price={prices?.story ?? null}
              onOpen={onOpenStory}
              onOpenAddWord={onOpenAddWord}
              onGetSuggestedWords={onGetStarterWords}
            />
          )
        ) : (
          menuSection
        )}
        {!hasActionBar && errorLine}
      </div>

      {/* One bar for what was chosen; padded to clear the bottom nav. */}
      {hasActionBar && (
        <div className="shrink-0 px-4 md:px-8 pt-2 pb-28 lg:pb-5 space-y-2 border-t border-blue-200 dark:border-slate-700">
          {errorLine}
          {isChainPicker ? (
            <>
              {chainWords.length > MAX_CHAIN_WORDS && (
                <p className="text-xs font-bold text-amber-600 dark:text-amber-400 text-center">
                  {tp.chainTooMany(chainWords.length, MAX_CHAIN_WORDS)}
                </p>
              )}
              <button type="button" onClick={makeChain} disabled={!canChain} className={mainButtonClass}>
                <Link2 className="w-5 h-5" />
                {chainWords.length
                  ? tp.makeChain(chainWords.length)
                  : tp.pickToMakeChain}
              </button>
              {chainWords.length > MAX_CHAIN_WORDS && (
                <button
                  type="button"
                  onClick={() => setChainSelection(EMPTY_SELECTION)}
                  className={secondButtonClass}
                >
                  {tp.clearAll}
                </button>
              )}
            </>
          ) : isAsking ? (
            <div className={`${sectionClass} flex flex-col items-center text-center`}>
              <p className={titleClass}>{tp.unfinishedAsk}</p>
              <div className="flex gap-2">
                <button type="button" onClick={resume} className={chipClass(true)}>
                  {tp.continue}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsAsking(false);
                    void begin();
                  }}
                  className={chipClass(false)}
                >
                  {tp.newSitting}
                </button>
              </div>
            </div>
          ) : chosenCount === 0 ? (
            <p className="text-xs font-bold text-slate-500 dark:text-slate-400 text-center">
              {tp.pickAtLeastOne}
            </p>
          ) : (
            <button
              type="button"
              onClick={() => void handleStart()}
              disabled={!canStart}
              className={mainButtonClass}
            >
              {isStarting ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <Play className="w-5 h-5 fill-white" />
              )}
              {tp.practiseNow(chosenCount)}
            </button>
          )}
        </div>
      )}
    </div>
  );
};
