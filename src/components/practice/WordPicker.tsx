'use client';

import React, { useEffect, useRef, useState } from 'react';
import { CheckSquare, ChevronDown, ChevronRight, Heart, MinusSquare, Search, Square } from 'lucide-react';
import { SRSState, UserWordListItem, VocabularySet } from '@/types';
import { STATE_PILLS } from '@/components/common/statePills';
import { soundFX } from '@/lib/audio';
import { shownMeaning } from '@/lib/word';
import { useT } from '@/i18n';

/** The ids of the ticked words. */
export type WordSelection = ReadonlySet<number>;

export const EMPTY_SELECTION: WordSelection = new Set();

const STATES: SRSState[] = ['new', 'learning', 'review', 'mastered'];
/** Words already in the day-based schedule are hidden until asked for. */
const DEFAULT_STATES: SRSState[] = ['new', 'learning'];
const STATES_KEY = 'practice-picker-states';

function loadStates(): SRSState[] {
  try {
    const stored = JSON.parse(localStorage.getItem(STATES_KEY) ?? '');
    if (Array.isArray(stored)) return STATES.filter((state) => stored.includes(state));
  } catch {
    // Nothing stored yet, or storage is unavailable.
  }
  return DEFAULT_STATES;
}

const idOf = (item: UserWordListItem) => Number(item.word.id);
const stateOf = (item: UserWordListItem): SRSState => item.state ?? 'new';

// Not `bg-slate-*`: the glass look thins those, and rows scrolling under a
// pinned bar would show through it.
const solidClass = 'bg-[rgb(var(--slate-50))] dark:bg-[rgb(var(--slate-900))]';
/** The page's top padding, which a pinned bar has to cover too. */
const PAGE_PADDING = 16;

const chipClass = (isActive: boolean) =>
  `flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-bold border-2 transition-all ${
    isActive
      ? 'bg-blue-600 text-white border-blue-400 shadow-clay-sm'
      : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-600'
  }`;

interface WordPickerProps {
  /** The words that can be picked. */
  items: UserWordListItem[];
  vocabularySets: VocabularySet[];
  favorites: string[];
  oftenMissedIds: number[];
  /** The words worth practising now: listed first and labelled. */
  learnDueIds: number[];
  /** Whether one button can tick all of those. */
  canPickDue?: boolean;
  selection: WordSelection;
  onChange: (selection: WordSelection) => void;
}

export const WordPicker: React.FC<WordPickerProps> = ({
  items,
  vocabularySets,
  favorites,
  oftenMissedIds,
  learnDueIds,
  canPickDue = false,
  selection,
  onChange,
}) => {
  const t = useT();
  const tp = t.practice;
  const [query, setQuery] = useState('');
  const [states, setStates] = useState(loadStates);
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [onlyMissed, setOnlyMissed] = useState(false);
  const [openIds, setOpenIds] = useState<ReadonlySet<number>>(new Set());
  // Set rows stick right under the filters, whose height depends on the wrapping.
  const filtersRef = useRef<HTMLDivElement>(null);
  const [filtersHeight, setFiltersHeight] = useState(0);

  useEffect(() => {
    const element = filtersRef.current;
    if (!element) return;
    const observer = new ResizeObserver(() => setFiltersHeight(element.offsetHeight));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const changeStates = (next: SRSState[]) => {
    setStates(next);
    try {
      localStorage.setItem(STATES_KEY, JSON.stringify(next));
    } catch {
      // Only the memory of the choice is lost.
    }
  };

  const due = new Set(learnDueIds);
  const missed = new Set(oftenMissedIds);
  const liked = new Set(favorites);
  const search = query.trim().toLowerCase();

  const narrowed = items.filter(
    (item) =>
      (!onlyFavorites || liked.has(String(item.word.id))) &&
      (!onlyMissed || missed.has(idOf(item))),
  );
  // A search looks in every status: a word typed by name must be found.
  const matching = search
    ? narrowed.filter((item) =>
        `${item.word.word} ${item.word.definition ?? ''} ${item.word.meaningVi ?? ''}`.toLowerCase().includes(search),
      )
    : narrowed.filter((item) => states.includes(stateOf(item)));
  const isFallback = !search && matching.length === 0 && narrowed.length > 0;
  const shown = isFallback ? narrowed : matching;

  const groups = new Map<number, UserWordListItem[]>();
  shown.forEach((item) => {
    const key = item.vocabularySetId ?? 0;
    const words = groups.get(key) ?? [];
    words.push(item);
    groups.set(key, words);
  });
  groups.forEach((words) =>
    words.sort((a, b) => Number(due.has(idOf(b))) - Number(due.has(idOf(a)))),
  );

  /** Ticks all of these, or unticks them when all already are. */
  const toggle = (words: UserWordListItem[]) => {
    soundFX.playPop();
    const next = new Set(selection);
    const isAll = words.every((item) => next.has(idOf(item)));
    words.forEach((item) => (isAll ? next.delete(idOf(item)) : next.add(idOf(item))));
    onChange(next);
  };

  const dueItems = items.filter((item) => due.has(idOf(item)));
  const isAllDue = dueItems.length > 0 && dueItems.every((item) => selection.has(idOf(item)));
  const toggleDue = () => {
    // Nothing ticked may stay hidden behind a filter.
    if (!isAllDue) {
      changeStates(
        STATES.filter((s) => states.includes(s) || dueItems.some((item) => stateOf(item) === s)),
      );
      setOnlyFavorites(false);
      setOnlyMissed(false);
      setQuery('');
    }
    toggle(dueItems);
  };

  return (
    <div>
      <div
        ref={filtersRef}
        className={`sticky -top-4 z-20 -mx-4 md:-mx-8 px-4 md:px-8 pt-2 pb-3 space-y-2.5 rounded-b-[16px] border-b border-blue-200 dark:border-slate-700 shadow-clay-sm ${solidClass}`}
      >
        <label className="flex items-center gap-2 rounded-2xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 focus-within:ring-2 focus-within:ring-blue-500">
          <Search aria-hidden className="w-4 h-4 shrink-0 text-slate-400" />
          {/* 16px, or iOS zooms the page on focus. */}
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={tp.picker.search}
            aria-label={tp.picker.search}
            className="min-w-0 flex-1 bg-transparent py-2.5 text-base text-slate-900 dark:text-slate-100 outline-none"
          />
        </label>
        <div className="flex flex-wrap gap-1.5">
          {STATES.map((state) => (
            <button
              key={state}
              type="button"
              aria-pressed={states.includes(state)}
              onClick={() =>
                changeStates(
                  states.includes(state) ? states.filter((s) => s !== state) : [...states, state],
                )
              }
              className={chipClass(states.includes(state))}
            >
              {t.library.states[state]}
              <span className="opacity-70">
                {items.filter((item) => stateOf(item) === state).length}
              </span>
            </button>
          ))}
          <button
            type="button"
            aria-pressed={onlyFavorites}
            onClick={() => setOnlyFavorites(!onlyFavorites)}
            className={chipClass(onlyFavorites)}
          >
            <Heart className="w-3.5 h-3.5" /> {tp.favorites}
          </button>
          <button
            type="button"
            aria-pressed={onlyMissed}
            onClick={() => setOnlyMissed(!onlyMissed)}
            className={chipClass(onlyMissed)}
          >
            {tp.oftenMissed}
          </button>
        </div>
      </div>

        {canPickDue && dueItems.length > 0 && (
          <button
            type="button"
            aria-pressed={isAllDue}
            onClick={toggleDue}
            className="mt-3 w-full flex items-center justify-center gap-2 py-2.5 rounded-2xl border-2 border-amber-400 text-sm font-extrabold text-amber-700 dark:text-amber-300"
          >
            {isAllDue ? <CheckSquare className="w-4 h-4" /> : <Square className="w-4 h-4" />}
            {tp.picker.pickDue(dueItems.length)}
          </button>
        )}

      {onlyMissed && (
        <p className="px-4 pt-3 text-xs text-slate-500 dark:text-slate-400">{tp.oftenMissedHelp}</p>
      )}
      {isFallback && (
        <p className="px-4 pt-3 text-xs text-slate-500 dark:text-slate-400">{tp.picker.showingAll}</p>
      )}
      {shown.length === 0 && (
        <p className="py-8 text-center text-sm text-slate-500 dark:text-slate-400">
          {tp.picker.noMatch}
        </p>
      )}

      <ul className="pt-3 space-y-3">
        {Array.from(groups, ([setId, words]) => {
          const name =
            vocabularySets.find((set) => set.id === setId)?.name ?? tp.picker.defaultSetName;
          const chosen = words.filter((item) => selection.has(idOf(item))).length;
          const dueCount = words.filter((item) => due.has(idOf(item))).length;
          const SetIcon = chosen === words.length ? CheckSquare : chosen > 0 ? MinusSquare : Square;
          const isOpen = Boolean(search) || openIds.has(setId);
          return (
            // `overflow-clip` rounds the rows off without becoming a scroller,
            // which `hidden` would: the set's row could then no longer stick.
            <li
              key={setId}
              className="overflow-clip rounded-2xl border-clay border-blue-200 dark:border-slate-700 bg-white dark:bg-slate-800 shadow-clay-sm"
            >
              {/* The box ticks the words shown; the rest of the row opens. */}
              <div
                style={{ top: filtersHeight - PAGE_PADDING }}
                className={`sticky z-10 flex items-center ${
                  isOpen ? 'border-b border-slate-200 dark:border-slate-700' : ''
                } ${solidClass}`}
              >
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={chosen === words.length ? true : chosen > 0 ? 'mixed' : false}
                  aria-label={tp.picker.chooseWholeSet(name)}
                  onClick={() => toggle(words)}
                  className="shrink-0 py-3 pl-4 pr-3"
                >
                  <SetIcon className={`w-5 h-5 ${chosen > 0 ? 'text-blue-600' : 'text-slate-400'}`} />
                </button>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => {
                    const next = new Set(openIds);
                    if (!next.delete(setId)) next.add(setId);
                    setOpenIds(next);
                  }}
                  className="min-w-0 flex-1 flex items-center gap-2 py-3 pr-4 text-left select-none"
                >
                  <span className="truncate text-sm font-extrabold text-slate-900 dark:text-slate-100">
                    {name}
                  </span>
                  <span className="shrink-0 text-xs text-slate-500 dark:text-slate-400">
                    {chosen > 0 ? `${chosen}/` : ''}
                    {words.length}
                    {dueCount > 0 ? ` · ${tp.picker.dueCount(dueCount)}` : ''}
                  </span>
                  <span className="ml-auto shrink-0 text-slate-500">
                    {isOpen ? (
                      <ChevronDown className="w-4 h-4" />
                    ) : (
                      <ChevronRight className="w-4 h-4" />
                    )}
                  </span>
                </button>
              </div>
              {isOpen && (
                <ul className="divide-y divide-slate-200 dark:divide-slate-700">
                  {words.map((item) => {
                    const isChosen = selection.has(idOf(item));
                    const isDue = due.has(idOf(item));
                    const WordIcon = isChosen ? CheckSquare : Square;
                    return (
                      <li key={String(item.word.id)}>
                        <label
                          className={`relative flex items-center gap-3 px-4 py-2.5 cursor-pointer select-none transition-colors ${
                            isChosen ? 'bg-blue-500/10' : 'hover:bg-blue-500/5'
                          }`}
                        >
                          {/* The native box can't be themed: hidden, but still
                              what the keyboard and screen readers use. */}
                          <input
                            type="checkbox"
                            checked={isChosen}
                            onChange={() => toggle([item])}
                            className="peer sr-only"
                          />
                          <WordIcon
                            aria-hidden
                            className={`w-5 h-5 shrink-0 rounded peer-focus-visible:ring-2 peer-focus-visible:ring-blue-500 ${
                              isChosen ? 'text-blue-600' : 'text-slate-400'
                            }`}
                          />
                          <span className="min-w-0 flex-1">
                            <span className="block break-words text-sm font-semibold text-slate-800 dark:text-slate-200">
                              {item.word.word}
                            </span>
                            <span className="block truncate text-xs text-slate-500 dark:text-slate-400">
                              {shownMeaning(item.word).large}
                            </span>
                          </span>
                          <span
                            className={`shrink-0 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              isDue
                                ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                                : STATE_PILLS[stateOf(item)]
                            }`}
                          >
                            {isDue ? tp.picker.due : t.library.states[stateOf(item)]}
                          </span>
                        </label>
                      </li>
                    );
                  })}
                </ul>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
};
