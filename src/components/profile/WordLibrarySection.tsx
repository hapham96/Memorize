'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  AlertCircle,
  BookMarked,
  ChevronLeft,
  ChevronRight,
  FileSpreadsheet,
  Heart,
  LayoutList,
  List,
  ListChecks,
  Loader2,
  CheckCircle2,
  Circle,
  Plus,
  RefreshCw,
  Search,
  SlidersHorizontal,
  Trash2,
  X,
} from 'lucide-react';
import { SRSData, SRSState, UserWordListItem, VocabularySet, Word } from '@/types';
import {
  WORDS_PAGE_SIZE,
  deleteUserWord,
  getUserWordLibrary,
  readCachedUserWordLibrary,
  searchUserWords,
} from '@/lib/api/word-client';
import { SRS_STATE_LABELS, exportWordsToExcel } from '@/lib/wordExcel';
import { soundFX } from '@/lib/audio';
import { trackEvent } from '@/lib/analytics';
import { getWordMeanings } from '@/lib/word';
import { daysFromToday, describeDueDay } from '@/lib/dueDay';
import { loadLibraryCompact, saveLibraryCompact } from '@/lib/storage';
import { WordDetailModal } from './WordDetailModal';
import { Mascot } from '@/components/mascot/Mascot';
import { FavoriteButton } from '@/components/common/FavoriteButton';
import { ConfirmModal } from '@/components/common/ConfirmModal';
import { moveWordsToSet } from '@/lib/api/category-client';
import { VocabularySetBar, type SetFilter } from './VocabularySetBar';

interface WordLibrarySectionProps {
  /**
   * The account's locally stored words. Three jobs: they fill the fields the
   * backend has no column for, they are the list shown when `GET /words` does
   * not answer, and their count is what tells this section a word was added.
   */
  allWords: Word[];
  /** Supplies status and due date for rows the backend did not report them for. */
  srsMap: Record<string, SRSData>;
  /** The account's `/vocabulary-sets` list; resolves each word's category name. */
  vocabularySets?: VocabularySet[];
  /**
   * A word was edited in the detail modal. The row here is updated on the spot;
   * this is what lets the copy `page.tsx` owns follow.
   */
  onWordUpdated?: (word: Word) => void;
  /** A word was deleted — it has already left this list and the cached library. */
  onWordDeleted?: (wordId: string) => void;
  /** Ids of the account's Favorite words. */
  favorites: string[];
  onToggleFavorite: (wordId: string) => void;
  /** Marks or unmarks many words at once, for the selection bar. */
  onSetFavorites: (wordIds: string[], isFavorite: boolean) => void;
  /**
   * A set was created, renamed or deleted, or words moved between sets.
   * Resolves once the set list and the cached library have been read again.
   */
  onSetsChanged: () => Promise<void>;
  /** Offered from the empty library. */
  onOpenAddWord?: () => void;
}

/** Only a word the server knows can be filed, marked or deleted in bulk. */
const isSynced = (wordId: string) => /^\d+$/.test(wordId);

/** A row says its status with a dot; the same dot on the filter chips names it. */
const STATE_DOTS: Record<SRSState, string> = {
  new: 'bg-slate-400',
  learning: 'bg-amber-500',
  review: 'bg-blue-500',
  mastered: 'bg-emerald-500',
};

/** The status as a pill on a full row. */
const STATE_PILLS: Record<SRSState, string> = {
  new: 'bg-slate-500/10 text-slate-600 dark:text-slate-300',
  learning: 'bg-amber-500/15 text-amber-700 dark:text-amber-300',
  review: 'bg-blue-500/15 text-blue-700 dark:text-blue-300',
  mastered: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300',
};

/** The status filter's options, in the order the SRS ladder runs. */
const STATUS_FILTERS: Array<{ value: SRSState | 'all'; label: string }> = [
  { value: 'all', label: 'Tất cả' },
  { value: 'new', label: SRS_STATE_LABELS.new },
  { value: 'learning', label: SRS_STATE_LABELS.learning },
  { value: 'review', label: SRS_STATE_LABELS.review },
  { value: 'mastered', label: SRS_STATE_LABELS.mastered },
];

/** How long typing settles before the term is sent to `GET /words?search=`. */
const SEARCH_DEBOUNCE_MS = 350;

/** The compact list is for big libraries, so it holds more rows per page. */
const COMPACT_PAGE_SIZE = 30;

/**
 * A row's status for filtering purposes.
 *
 * A word the backend has never scheduled — a local-only one, or a row that
 * reported no status — is new, not stateless: it has to land under some chip or
 * "Tất cả" would count more words than the four chips together.
 */
function filterState(item: UserWordListItem): SRSState {
  return item.state ?? 'new';
}

/** Whether any meaning of `word` contains `needle` (already lower-cased). */
function meaningMatches(word: Word, needle: string): boolean {
  return getWordMeanings(word).some((meaning) => meaning.definition?.toLowerCase().includes(needle));
}

/**
 * Whether a locally stored word looks like a match for `term`, on the headword,
 * part of speech or any meaning.
 *
 * Used for words the backend has never seen (see `withLocalOnly`) and for the
 * offline fallback — the server's search decides headword matches for the rest.
 */
function matchesLocally(word: Word, term: string): boolean {
  const needle = term.toLowerCase();
  return (
    [word.word, word.pos].some((field) => field?.toLowerCase().includes(needle)) ||
    meaningMatches(word, needle)
  );
}

/** Rows built from what this device holds, for when `GET /words` does not answer. */
function localRows(words: Word[], srsMap: Record<string, SRSData>): UserWordListItem[] {
  return words.map((word) => ({
    word,
    state: srsMap[word.id]?.state,
    dueAt: srsMap[word.id]?.nextReviewDate,
  }));
}

/**
 * Prepends any local word the fetched library does not list.
 *
 * A word added while the backend was unreachable is only on this device, so the
 * cached library has never heard of it — without this the row the user just
 * created would silently be missing. Newest first, since that is what a
 * just-added word is.
 */
function withLocalOnly(
  items: UserWordListItem[],
  words: Word[],
  srsMap: Record<string, SRSData>,
): UserWordListItem[] {
  const known = new Set(items.map((item) => String(item.word.id)));
  const missing = words.filter((word) => !known.has(String(word.id)));
  if (missing.length === 0) return items;
  return [...localRows(missing, srsMap), ...items];
}

/** `HH:MM` of the moment the cached copy was read. */
function formatFetchedAt(timestamp: number): string | null {
  if (!timestamp) return null;
  const date = new Date(timestamp);
  return Number.isNaN(date.getTime())
    ? null
    : date.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
}

/**
 * When a row comes back for review. A new word has no schedule yet; a date
 * already past reads as due today, and is the one shown in amber.
 */
function dueLabel(item: UserWordListItem): { text: string; isDue: boolean } | null {
  if (filterState(item) === 'new') return { text: 'Chưa học', isDue: false };
  const day = describeDueDay(item.dueAt);
  if (!day) return null;
  const days = daysFromToday(item.dueAt) ?? 1;
  return days <= 0 ? { text: 'Cần ôn hôm nay', isDue: true } : { text: `Ôn ${day}`, isDue: false };
}

const iconButtonShape = 'p-2 rounded-button border-2 transition-all disabled:opacity-40';
const iconButton = `${iconButtonShape} bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-600`;
/** A toggled-on icon button. Its own colours, not layered over `iconButton`'s:
 *  two background utilities on one element resolve by stylesheet order, which
 *  let the slate fill win under the white icon in light mode. */
const iconButtonOn = `${iconButtonShape} bg-blue-600 text-white border-blue-600 dark:border-blue-400 shadow-clay-sm`;

const barButton =
  'shrink-0 flex items-center gap-1 px-2.5 py-1.5 rounded-button text-[11px] font-bold border-2 transition-all disabled:opacity-40';

export const WordLibrarySection: React.FC<WordLibrarySectionProps> = ({
  allWords,
  srsMap,
  vocabularySets = [],
  onWordUpdated,
  onWordDeleted,
  favorites,
  onToggleFavorite,
  onSetFavorites,
  onSetsChanged,
  onOpenAddWord,
}) => {
  const [setFilter, setSetFilter] = useState<SetFilter>(null);
  // The secondary filters (sets, Favorites) live behind the filter button.
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [isCompact, setIsCompact] = useState(false);
  // Ids ticked for a bulk action, or null while not choosing.
  const [picked, setPicked] = useState<Set<string> | null>(null);
  const [isBulkBusy, setIsBulkBusy] = useState(false);
  const [bulkError, setBulkError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  // What is typed in the box, updated on every keystroke.
  const [query, setQuery] = useState('');
  // The settled term — what `GET /words?search=` is actually asked for.
  const [activeQuery, setActiveQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<SRSState | 'all'>('all');
  // The current result set — the whole library, or the whole match set for
  // `activeQuery`. Either way it is paged locally below.
  const [items, setItems] = useState<UserWordListItem[] | null>(null);
  const [fetchedAt, setFetchedAt] = useState(0);
  const [isFromCache, setIsFromCache] = useState(false);
  // True until the mount effect has read the cache, so the first paint is
  // a spinner rather than a flash of the empty-library state.
  const [isLoading, setIsLoading] = useState(true);
  // Set when `GET /words` did not answer, so the list below is the local copy.
  const [isOffline, setIsOffline] = useState(false);
  const [exportError, setExportError] = useState<string | null>(null);
  // An export waiting for the reader to confirm it.
  const [exportRequest, setExportRequest] = useState<{ onlyPicked: boolean; count: number } | null>(
    null,
  );
  // The row whose detail modal is open — a snapshot, so a background refresh
  // cannot swap the word under the reader.
  const [selected, setSelected] = useState<UserWordListItem | null>(null);
  // Only the newest read may write state; a refresh started while one is still
  // open would otherwise be overtaken by the slower answer.
  const requestRef = useRef(0);
  // Read through refs so a re-render with a new `allWords`/`srsMap` identity does
  // not re-run the load effect — the library is fetched once, not per render.
  const localRef = useRef({ allWords, srsMap, vocabularySets });
  localRef.current = { allWords, srsMap, vocabularySets };

  // A device preference, read after mount like every other stored value.
  useEffect(() => {
    setIsCompact(loadLibraryCompact());
  }, []);

  /**
   * Loads the rows for `search` — the whole library when it is empty.
   *
   * A search goes to the backend, which matches headwords, and is not cached.
   * Meanings are matched here against the cached library on top, since the
   * learner looks words up by what they mean as often as by how they are spelt.
   * Only the unsearched library is read from localStorage.
   */
  const loadLibrary = useCallback(async (search: string, force: boolean) => {
    const requestId = ++requestRef.current;
    const isCurrent = () => requestRef.current === requestId;
    const { allWords: words, srsMap: srs, vocabularySets: sets } = localRef.current;

    if (search) {
      setIsLoading(true);
      const library = readCachedUserWordLibrary()?.items ?? localRows(words, srs);
      try {
        const found = await searchUserWords(search, { fallbacks: words, vocabularySets: sets });
        if (!isCurrent()) return;
        const foundIds = new Set(found.map((item) => String(item.word.id)));
        const needle = search.toLowerCase();
        const byMeaning = library.filter(
          (item) => !foundIds.has(String(item.word.id)) && meaningMatches(item.word, needle),
        );
        // A word added while the backend was unreachable is only on this
        // device, so no server search can return it — matched here instead.
        const localMatches = words.filter((word) => matchesLocally(word, search));
        setItems(withLocalOnly([...found, ...byMeaning], localMatches, srs));
        setFetchedAt(0);
        setIsFromCache(false);
        setIsOffline(false);
      } catch (err) {
        // Same contract as the library read: the screen still answers, from
        // whatever this device holds — matched locally, since the backend that
        // would have decided is the one that did not answer.
        console.warn('Could not search words on API, filtering local library:', err);
        if (!isCurrent()) return;
        setItems(withLocalOnly(library, words, srs).filter((item) => matchesLocally(item.word, search)));
        setFetchedAt(0);
        setIsFromCache(false);
        setIsOffline(true);
      } finally {
        if (isCurrent()) setIsLoading(false);
      }
      return;
    }

    // A cache hit costs nothing, so it is applied straight away — no loading
    // state, no spinner flash on a tab that already has its data.
    if (!force) {
      const cached = readCachedUserWordLibrary();
      if (cached) {
        setItems(withLocalOnly(cached.items, words, srs));
        setFetchedAt(cached.fetchedAt);
        setIsFromCache(true);
        setIsOffline(false);
        setIsLoading(false);
        return;
      }
    }

    setIsLoading(true);
    try {
      const library = await getUserWordLibrary({ force, fallbacks: words, vocabularySets: sets });
      if (!isCurrent()) return;
      setItems(withLocalOnly(library.items, words, srs));
      setFetchedAt(library.fetchedAt);
      setIsFromCache(library.fromCache);
      setIsOffline(false);
    } catch (err) {
      // Same contract as every other read here: the screen still renders, from
      // whatever this device already holds.
      console.warn('Could not fetch words from API, using local library:', err);
      if (!isCurrent()) return;
      setItems(localRows(words, srs));
      setFetchedAt(0);
      setIsFromCache(false);
      setIsOffline(true);
    } finally {
      if (isCurrent()) setIsLoading(false);
    }
  }, []);

  // Typing settles before it costs a request — one search per pause, not one
  // per keystroke.
  useEffect(() => {
    const trimmedQuery = query.trim();
    if (trimmedQuery === activeQuery) return;
    const timer = setTimeout(() => setActiveQuery(trimmedQuery), SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [query, activeQuery]);

  // Runs on mount, when the settled search term changes, and again when the
  // account's word count changes — i.e. after a word is added, which is also
  // when `addWord` drops the cache, so that run is the one that actually goes
  // to the network. Every other unsearched visit is a cache hit.
  useEffect(() => {
    void loadLibrary(activeQuery, false);
  }, [activeQuery, allWords.length, loadLibrary]);

  // A result set the reader did not ask for should not open on page 4.
  useEffect(() => {
    setPage(1);
  }, [activeQuery, statusFilter, setFilter, isCompact]);

  /** The result set narrowed by the set and Favorite filter. */
  const inScope = useMemo(
    () =>
      (items ?? []).filter((item) => {
        if (setFilter === null) return true;
        if (setFilter === 'favorites') return favorites.includes(String(item.word.id));
        return item.vocabularySetId === setFilter;
      }),
    [items, setFilter, favorites],
  );

  /** The rows actually listed — the above narrowed by the status chip. */
  const filtered = useMemo(() => {
    if (statusFilter === 'all') return inScope;
    return inScope.filter((item) => filterState(item) === statusFilter);
  }, [inScope, statusFilter]);

  /** How many rows each status chip would leave. */
  const statusCounts = useMemo(() => {
    const counts: Record<SRSState, number> = { new: 0, learning: 0, review: 0, mastered: 0 };
    inScope.forEach((item) => {
      counts[filterState(item)] += 1;
    });
    return counts;
  }, [inScope]);

  const isFiltering = activeQuery !== '' || statusFilter !== 'all' || setFilter !== null;
  const scopeLabel =
    setFilter === null
      ? null
      : setFilter === 'favorites'
        ? 'Yêu thích'
        : vocabularySets.find((set) => set.id === setFilter)?.name ?? 'Bộ từ';

  /** Re-reads sets and library, then repaints from the fresh cache. */
  const refreshAfterSetChange = async () => {
    await onSetsChanged();
    await loadLibrary(activeQuery, false);
  };

  const togglePicked = (wordId: string) => {
    setPicked((prev) => {
      const next = new Set(prev);
      if (!next.delete(wordId)) next.add(wordId);
      return next;
    });
  };

  const pickable = filtered.map((item) => String(item.word.id)).filter(isSynced);
  const pickedIds = picked ? Array.from(picked) : [];
  const allPickedFavorite = pickedIds.length > 0 && pickedIds.every((id) => favorites.includes(id));

  const stopPicking = () => {
    setPicked(null);
    setBulkError(null);
  };

  const movePicked = async (targetId: number) => {
    if (!pickedIds.length || isBulkBusy) return;
    setIsBulkBusy(true);
    setBulkError(null);
    try {
      await moveWordsToSet(targetId, pickedIds);
      stopPicking();
      await refreshAfterSetChange();
    } catch (err) {
      console.warn('Could not move words:', err);
      setBulkError('Không chuyển được, kiểm tra kết nối rồi thử lại nhé.');
    } finally {
      setIsBulkBusy(false);
    }
  };

  const favoritePicked = () => {
    if (!pickedIds.length) return;
    soundFX.playPop();
    onSetFavorites(pickedIds, !allPickedFavorite);
  };

  /** One request per word: the API deletes words one at a time. */
  const deletePicked = async () => {
    if (!pickedIds.length || isBulkBusy) return;
    if (!confirm(`Xoá ${pickedIds.length} từ? Lịch ôn của các từ này cũng bị xoá, không hoàn tác được.`)) {
      return;
    }
    setIsBulkBusy(true);
    setBulkError(null);
    const deleted: string[] = [];
    for (const id of pickedIds) {
      try {
        await deleteUserWord(id);
        deleted.push(id);
      } catch (err) {
        console.warn('Could not delete word:', id, err);
      }
    }
    const gone = new Set(deleted);
    setItems((prev) => (prev === null ? prev : prev.filter((item) => !gone.has(String(item.word.id)))));
    deleted.forEach((id) => onWordDeleted?.(id));
    setIsBulkBusy(false);
    if (deleted.length === pickedIds.length) {
      stopPicking();
    } else {
      setPicked(new Set(pickedIds.filter((id) => !gone.has(id))));
      setBulkError(`Không xoá được ${pickedIds.length - deleted.length} từ, thử lại nhé.`);
    }
  };

  const pageSize = isCompact ? COMPACT_PAGE_SIZE : WORDS_PAGE_SIZE;
  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  // A page can fall past the end after the library shrinks; step back rather
  // than showing an empty list under a "trang 4 / 2" label.
  useEffect(() => {
    if (page > totalPages) setPage(totalPages);
  }, [page, totalPages]);

  const rows = useMemo(
    () => filtered.slice((page - 1) * pageSize, page * pageSize),
    [filtered, page, pageSize],
  );
  const rangeStart = rows.length === 0 ? 0 : (page - 1) * pageSize + 1;
  const rangeEnd = rangeStart === 0 ? 0 : rangeStart + rows.length - 1;
  const cacheLabel = isFromCache ? formatFetchedAt(fetchedAt) : null;

  /**
   * The rows an export writes. The result set is already in state, so the sheet
   * is built from what is on screen instead of paging the endpoint again — which
   * also means an active search or filter narrows the file to exactly the rows
   * the reader is looking at, and a selection to the ticked ones.
   */
  const exportItemsFor = (onlyPicked: boolean) =>
    onlyPicked
      ? filtered.filter((item) => picked?.has(String(item.word.id)))
      : items === null
        ? localRows(localRef.current.allWords, localRef.current.srsMap)
        : filtered;

  /** Asks first; with nothing to write, says so instead of asking. */
  const requestExport = (onlyPicked = false) => {
    soundFX.playPop();
    setExportError(null);
    const count = exportItemsFor(onlyPicked).length;
    if (count === 0) {
      setExportError(isFiltering ? 'Không có từ nào khớp bộ lọc để xuất.' : 'Chưa có từ nào để xuất.');
      return;
    }
    setExportRequest({ onlyPicked, count });
  };

  const confirmExport = () => {
    if (!exportRequest) return;
    const { onlyPicked } = exportRequest;
    setExportRequest(null);
    try {
      const exportItems = exportItemsFor(onlyPicked);
      exportWordsToExcel(exportItems);
      trackEvent('export_words', { count: exportItems.length, filtered: isFiltering || onlyPicked });
    } catch (err) {
      setExportError(err instanceof Error ? err.message : 'Không xuất được file Excel.');
    }
  };

  const handleRefresh = () => {
    if (isLoading) return;
    soundFX.playPop();
    void loadLibrary(activeQuery, true);
  };

  const toggleCompact = () => {
    soundFX.playPop();
    setIsCompact((prev) => {
      saveLibraryCompact(!prev);
      return !prev;
    });
  };

  /** Back to the whole library — clears the term and every filter together. */
  const handleClearFilters = () => {
    soundFX.playPop();
    setQuery('');
    setActiveQuery('');
    setStatusFilter('all');
    setSetFilter(null);
  };

  const handleClearQuery = () => {
    soundFX.playPop();
    setQuery('');
    setActiveQuery('');
  };

  const openDetail = (item: UserWordListItem) => {
    soundFX.playPop();
    setSelected(item);
  };

  /** Where the open word sits in the listed rows, or -1 once it has left them. */
  const selectedIndex = useMemo(() => {
    if (!selected) return -1;
    const targetId = String(selected.word.id);
    return filtered.findIndex((item) => String(item.word.id) === targetId);
  }, [filtered, selected]);

  /**
   * Steps the modal to the neighbouring row of the filtered list, and moves the
   * list's page along with it so closing the modal lands on the word last seen.
   */
  const stepSelected = (delta: number) => {
    const nextIndex = selectedIndex + delta;
    if (selectedIndex < 0 || nextIndex < 0 || nextIndex >= filtered.length) return;
    setSelected(filtered[nextIndex]);
    setPage(Math.floor(nextIndex / pageSize) + 1);
  };

  /**
   * Folds an edited word back into the result set and into the open modal, so
   * neither shows the sense that was just rewritten. The cached library was
   * already patched by the client that sent the request — nothing is refetched.
   */
  const handleWordUpdated = (updated: Word) => {
    const targetId = String(updated.id);
    setItems((prev) =>
      prev === null
        ? prev
        : prev.map((item) =>
            String(item.word.id) === targetId ? { ...item, word: updated } : item,
          ),
    );
    setSelected((prev) => (prev ? { ...prev, word: updated } : prev));
    onWordUpdated?.(updated);
  };

  /** Drops a deleted word's row; the modal closes itself. */
  const handleWordDeleted = (wordId: string) => {
    const targetId = String(wordId);
    setItems((prev) =>
      prev === null ? prev : prev.filter((item) => String(item.word.id) !== targetId),
    );
    setSelected(null);
    onWordDeleted?.(targetId);
  };

  const goToPage = (next: number) => {
    if (next < 1 || next > totalPages || next === page) return;
    soundFX.playPop();
    setPage(next);
  };

  /** A tap opens the word, or ticks it while choosing. */
  const handleRowClick = (item: UserWordListItem) => {
    const id = String(item.word.id);
    if (picked === null) openDetail(item);
    else if (isSynced(id)) togglePicked(id);
  };

  const isFirstLoad = items === null && isLoading;
  const isEmpty = !isLoading && rows.length === 0;

  const pickMark = (id: string) =>
    picked !== null &&
    (picked.has(id) ? (
      <CheckCircle2 className="w-4 h-4 shrink-0 text-blue-600" />
    ) : (
      <Circle
        className={`w-4 h-4 shrink-0 ${isSynced(id) ? 'text-slate-300 dark:text-slate-600' : 'opacity-0'}`}
      />
    ));

  return (
    // On a phone there is no outer card: its border and padding cost the rows width.
    <div className="md:bg-white md:dark:bg-slate-800 md:rounded-card md:p-5 md:border-clay md:border-blue-200 md:dark:border-slate-700 md:shadow-clay-sm">
      {/* Section header */}
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="min-w-0">
          <h3 className="font-display font-extrabold text-slate-900 dark:text-slate-100 flex items-center gap-2">
            <BookMarked className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
            <span className="truncate">Kho từ vựng</span>
          </h3>
          {/* Says out loud that nothing was requested, and offers the way to. */}
          {!isLoading && cacheLabel && (
            <p className="text-[10px] text-slate-400 mt-0.5">Dữ liệu đã lưu · cập nhật {cacheLabel}</p>
          )}
        </div>

        <div className="shrink-0 flex items-center gap-1.5">
          <button
            onClick={handleRefresh}
            disabled={isLoading}
            aria-label="Tải lại danh sách từ"
            title="Tải lại từ máy chủ"
            className={iconButton}
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
          </button>
          <button
            onClick={toggleCompact}
            aria-pressed={isCompact}
            aria-label={isCompact ? 'Xem dạng thẻ' : 'Xem dạng gọn'}
            title={isCompact ? 'Xem dạng thẻ' : 'Xem dạng gọn'}
            className={iconButton}
          >
            {isCompact ? <LayoutList className="w-3.5 h-3.5" /> : <List className="w-3.5 h-3.5" />}
          </button>
          <button
            onClick={() => requestExport()}
            disabled={isLoading}
            aria-label="Xuất Excel"
            title="Xuất Excel những từ đang hiển thị"
            className="p-2 rounded-button bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-700 dark:text-emerald-400 border-2 border-emerald-500/25 transition-all disabled:opacity-60"
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Search and the filter button. The term goes to `GET /words?search=`,
          debounced; meanings are matched locally on top (see loadLibrary). */}
      <div className="flex items-center gap-2 mb-2.5">
        <div className="relative flex-1 min-w-0">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
          {/* Not `type="search"`: WebKit draws its own clear button, which would
              sit next to the one below. */}
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            // Enter searches now instead of waiting out the debounce.
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                setActiveQuery(query.trim());
              }
            }}
            placeholder="Tìm theo từ hoặc nghĩa…"
            aria-label="Tìm theo từ hoặc nghĩa"
            className="w-full pl-8 pr-8 py-2 rounded-xl border-clay border-blue-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 shadow-clay-inset text-slate-900 dark:text-slate-100 text-xs placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          {query && (
            <button
              type="button"
              onClick={handleClearQuery}
              aria-label="Xóa từ khóa tìm kiếm"
              className="absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded-full text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
        <button
          type="button"
          onClick={() => {
            soundFX.playPop();
            setIsFilterOpen((prev) => !prev);
          }}
          aria-expanded={isFilterOpen}
          aria-label="Bộ lọc khác"
          title="Lọc theo bộ từ, Yêu thích"
          className={`relative ${isFilterOpen ? iconButtonOn : iconButton}`}
        >
          <SlidersHorizontal className="w-3.5 h-3.5" />
          {setFilter !== null && (
            <span
              aria-hidden
              className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-blue-600 ring-2 ring-white dark:ring-slate-800"
            />
          )}
        </button>
      </div>

      {isFilterOpen ? (
        <VocabularySetBar
          sets={vocabularySets}
          filter={setFilter}
          onSelect={setSetFilter}
          onChanged={refreshAfterSetChange}
        />
      ) : (
        // A filter that is on stays visible while the panel is closed.
        scopeLabel && (
          <div className="mb-2.5">
            <button
              type="button"
              onClick={() => setSetFilter(null)}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-blue-600 text-white text-[11px] font-bold"
            >
              {setFilter === 'favorites' && <Heart className="w-3 h-3 fill-white" />}
              <span className="max-w-40 truncate">{scopeLabel}</span>
              <X className="w-3 h-3" aria-label="Bỏ lọc" />
            </button>
          </div>
        )
      )}

      {/* Status filter, the one main row — applied to the rows in hand, not a
          second request: `GET /words` has no status parameter. */}
      <div className="flex items-center gap-1 overflow-x-auto pb-1 mb-2 -mx-1 px-1">
        {STATUS_FILTERS.map((option) => {
          const isActive = statusFilter === option.value;
          const count = option.value === 'all' ? inScope.length : statusCounts[option.value];
          return (
            <button
              key={option.value}
              type="button"
              onClick={() => {
                soundFX.playPop();
                setStatusFilter(option.value);
              }}
              aria-pressed={isActive}
              className={`shrink-0 flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold border-2 transition-all ${
                isActive
                  ? 'bg-blue-600 text-white border-blue-400 shadow-clay-sm'
                  : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-600'
              }`}
            >
              {option.value !== 'all' && (
                <span
                  aria-hidden
                  className={`w-2 h-2 rounded-full ${isActive ? 'bg-white' : STATE_DOTS[option.value]}`}
                />
              )}
              <span>{option.label}</span>
              {items !== null && (
                <span className={isActive ? 'text-blue-200' : 'text-slate-400'}>{count}</span>
              )}
            </button>
          );
        })}
      </div>

      {/* What is listed, and the way into choosing. */}
      <div className="mb-2 flex items-center justify-between gap-2 text-[11px]">
        <p className="min-w-0 text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
          {isLoading && <Loader2 className="w-3 h-3 animate-spin shrink-0" />}
          <span className="truncate">
            {isLoading
              ? activeQuery
                ? 'Đang tìm từ…'
                : 'Đang tải danh sách từ…'
              : rows.length === 0
                ? isFiltering
                  ? 'Không có từ nào khớp'
                  : 'Chưa có từ nào'
                : `${total} ${isFiltering ? 'kết quả' : 'từ'} · ${rangeStart}–${rangeEnd}`}
          </span>
        </p>
        {picked === null && pickable.length > 0 && (
          <button
            type="button"
            onClick={() => {
              soundFX.playPop();
              setPicked(new Set());
            }}
            className="shrink-0 flex items-center gap-1 font-bold text-blue-600 dark:text-blue-400"
          >
            <ListChecks className="w-3.5 h-3.5" />
            Chọn nhiều
          </button>
        )}
      </div>

      {/* The bulk actions, while choosing. Sticky so they stay in reach on a long page. */}
      {picked !== null && (
        <div className="sticky top-0 z-10 mb-3 p-2 rounded-2xl bg-white dark:bg-slate-800 border-clay border-blue-300 dark:border-slate-600 shadow-clay-sm space-y-2">
          <div className="flex items-center justify-between gap-2 text-[11px] font-bold">
            <span className="text-slate-700 dark:text-slate-200">Đã chọn {picked.size}</span>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() =>
                  setPicked(picked.size === pickable.length ? new Set() : new Set(pickable))
                }
                className="text-blue-600 dark:text-blue-400"
              >
                {picked.size === pickable.length ? 'Bỏ chọn hết' : `Chọn cả ${pickable.length}`}
              </button>
              <button type="button" onClick={stopPicking} className="text-slate-500">
                Xong
              </button>
            </div>
          </div>
          <div className="flex items-center gap-1.5 overflow-x-auto -mx-1 px-1">
            <button
              type="button"
              onClick={favoritePicked}
              disabled={picked.size === 0 || isBulkBusy}
              className={`${barButton} bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/25`}
            >
              <Heart className={`w-3.5 h-3.5 ${allPickedFavorite ? '' : 'fill-current'}`} />
              {allPickedFavorite ? 'Bỏ yêu thích' : 'Yêu thích'}
            </button>
            {vocabularySets.length > 1 && (
              <select
                value=""
                disabled={picked.size === 0 || isBulkBusy}
                onChange={(e) => void movePicked(Number(e.target.value))}
                aria-label="Chuyển sang bộ"
                className={`${barButton} bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-blue-200 dark:border-slate-700`}
              >
                <option value="" disabled>
                  Chuyển bộ…
                </option>
                {vocabularySets.map((set) => (
                  <option key={set.id} value={set.id}>
                    {set.name}
                  </option>
                ))}
              </select>
            )}
            <button
              type="button"
              onClick={() => requestExport(true)}
              disabled={picked.size === 0 || isBulkBusy}
              className={`${barButton} bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/25`}
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              Xuất
            </button>
            <button
              type="button"
              onClick={() => void deletePicked()}
              disabled={picked.size === 0 || isBulkBusy}
              className={`${barButton} bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/25`}
            >
              <Trash2 className="w-3.5 h-3.5" />
              Xoá
            </button>
            {isBulkBusy && <Loader2 className="w-3.5 h-3.5 shrink-0 animate-spin text-blue-600" />}
          </div>
          {bulkError && (
            <p role="alert" className="text-[11px] font-semibold text-red-500">
              {bulkError}
            </p>
          )}
        </div>
      )}

      {isOffline && (
        <div className="mb-3 flex items-start gap-2 rounded-2xl px-3 py-2 bg-amber-50 dark:bg-amber-500/10 border-2 border-amber-200 dark:border-amber-500/25">
          <AlertCircle className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
          <p className="text-[11px] text-amber-700 dark:text-amber-300 leading-snug">
            Không kết nối được máy chủ — đang hiển thị dữ liệu lưu trên thiết bị này.
          </p>
        </div>
      )}

      {exportError && (
        <div className="mb-3 flex items-start gap-2 rounded-2xl px-3 py-2 bg-red-50 dark:bg-red-500/10 border-2 border-red-200 dark:border-red-500/25">
          <AlertCircle className="w-3.5 h-3.5 text-red-600 dark:text-red-400 shrink-0 mt-0.5" />
          <p className="text-[11px] text-red-700 dark:text-red-300 leading-snug">{exportError}</p>
        </div>
      )}

      {/* Rows */}
      {isFirstLoad ? (
        <div className="clay-well px-4 py-10 flex flex-col items-center justify-center gap-2">
          <Loader2 className="w-5 h-5 animate-spin text-blue-600 dark:text-blue-400" />
          <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">Đang tải từ vựng…</p>
        </div>
      ) : isEmpty ? (
        <div className="clay-well px-4 py-8 text-center">
          {!isFiltering && <Mascot mood="sleep" size={72} interactive={false} className="mx-auto mb-2" />}
          <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">
            {isFiltering ? 'Không tìm thấy từ nào' : 'Kho từ của bạn còn trống'}
          </p>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
            {isFiltering ? 'Thử từ khóa khác hoặc bỏ bớt bộ lọc.' : 'Thêm từ mới để chúng xuất hiện tại đây.'}
          </p>
          {isFiltering ? (
            <button
              type="button"
              onClick={handleClearFilters}
              className="mt-3 px-3 py-1.5 rounded-button bg-white dark:bg-slate-800 text-blue-600 dark:text-blue-400 font-bold text-[11px] border-2 border-blue-200 dark:border-slate-600 transition-all"
            >
              Xóa bộ lọc
            </button>
          ) : (
            onOpenAddWord && (
              <button
                type="button"
                onClick={onOpenAddWord}
                className="mt-3 inline-flex items-center gap-1 px-3 py-1.5 rounded-button bg-blue-600 text-white font-bold text-[11px] border-clay border-blue-400 transition-all"
              >
                <Plus className="w-3.5 h-3.5" />
                Thêm từ
              </button>
            )
          )}
        </div>
      ) : (
        <div className="relative" aria-busy={isLoading}>
          {/* A refresh keeps the previous rows in place, dimmed under a spinner,
              rather than emptying the section while it waits. */}
          <div
            className={`transition-opacity ${isCompact ? 'rounded-2xl border-clay border-slate-200 dark:border-slate-700 divide-y divide-slate-200 dark:divide-slate-700 overflow-hidden' : 'space-y-2'} ${
              isLoading ? 'opacity-40 pointer-events-none' : 'opacity-100'
            }`}
          >
            {rows.map((item, index) => {
              const id = String(item.word.id);
              const state = filterState(item);
              const due = dueLabel(item);
              const isPicked = picked?.has(id) ?? false;
              const rowLabel =
                picked === null ? `Xem chi tiết từ ${item.word.word}` : `Chọn từ ${item.word.word}`;

              if (isCompact) {
                // One line a word: headword, meaning, when it is due, status dot.
                return (
                  <button
                    key={`${id}-${index}`}
                    type="button"
                    onClick={() => handleRowClick(item)}
                    aria-pressed={picked === null ? undefined : isPicked}
                    aria-label={rowLabel}
                    className={`w-full text-left flex items-center gap-2.5 px-3 py-2 transition-colors ${
                      isPicked
                        ? 'bg-blue-50 dark:bg-blue-950/40'
                        : 'bg-white dark:bg-slate-800 md:bg-slate-50 md:dark:bg-slate-900/40 hover:bg-blue-50/60 dark:hover:bg-slate-700/40'
                    }`}
                  >
                    {pickMark(id)}
                    <span className="w-24 sm:w-32 shrink-0 truncate font-bold text-xs text-slate-900 dark:text-slate-100">
                      {item.word.word}
                    </span>
                    <span className="min-w-0 flex-1 truncate text-[11px] text-slate-600 dark:text-slate-300">
                      {item.word.definition || '—'}
                    </span>
                    {due && (
                      <span
                        className={`shrink-0 text-[10px] font-semibold ${
                          due.isDue ? 'text-amber-600 dark:text-amber-400' : 'text-slate-400'
                        }`}
                      >
                        {due.text}
                      </span>
                    )}
                    <span
                      role="img"
                      aria-label={SRS_STATE_LABELS[state]}
                      title={SRS_STATE_LABELS[state]}
                      className={`shrink-0 w-2 h-2 rounded-full ${STATE_DOTS[state]}`}
                    />
                  </button>
                );
              }

              return (
                <div key={`${id}-${index}`} className="relative">
                  <motion.button
                    type="button"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.18, delay: index * 0.02 }}
                    onClick={() => handleRowClick(item)}
                    aria-pressed={picked === null ? undefined : isPicked}
                    aria-label={rowLabel}
                    className={`w-full text-left flex items-start gap-3 p-3 rounded-2xl border-clay bg-white dark:bg-slate-800 md:bg-slate-50 md:dark:bg-slate-900/40 hover:border-blue-300 dark:hover:border-blue-500/40 active:scale-[0.99] transition-all ${
                      isPicked ? 'border-blue-500' : 'border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    {picked !== null && <span className="mt-0.5">{pickMark(id)}</span>}
                    <span className="min-w-0 flex-1 block">
                      {/* Room on the right for the heart, which sits over this line. */}
                      <span className="block pr-8 break-words font-bold text-sm text-slate-900 dark:text-slate-100">
                        {item.word.word}
                      </span>
                      <span className="block pr-8 truncate text-[11px] text-slate-400">
                        {[item.word.pos, item.word.level, item.word.ipa].filter(Boolean).join(' · ')}
                      </span>
                      <span className="mt-1 block text-xs text-slate-700 dark:text-slate-200 line-clamp-2">
                        {item.word.definition || '—'}
                      </span>
                      <span className="mt-2 flex items-center justify-between gap-2">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${STATE_PILLS[state]}`}
                        >
                          {SRS_STATE_LABELS[state]}
                        </span>
                        {due && (
                          <span
                            className={`text-[10px] font-semibold ${
                              due.isDue ? 'text-amber-600 dark:text-amber-400' : 'text-slate-400'
                            }`}
                          >
                            {due.text}
                          </span>
                        )}
                      </span>
                    </span>
                  </motion.button>
                  {/* Beside the row's button, not inside it: buttons cannot nest. */}
                  {picked === null && isSynced(id) && (
                    <FavoriteButton
                      isFavorite={favorites.includes(id)}
                      onToggle={() => onToggleFavorite(id)}
                      className="absolute top-1.5 right-1.5"
                    />
                  )}
                </div>
              );
            })}
          </div>

          {isLoading && (
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="flex items-center gap-2 px-3 py-2 rounded-full bg-white dark:bg-slate-800 border-clay border-blue-200 dark:border-slate-700 shadow-clay-sm text-[11px] font-bold text-slate-600 dark:text-slate-300">
                <Loader2 className="w-3.5 h-3.5 animate-spin text-blue-600 dark:text-blue-400" />
                Đang tải…
              </span>
            </div>
          )}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="mt-4 flex items-center justify-between gap-3">
          <button
            onClick={() => goToPage(page - 1)}
            disabled={page <= 1 || isLoading}
            className="flex items-center gap-1 px-3 py-2 rounded-button bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 font-bold text-[11px] border-2 border-slate-200 dark:border-slate-600 transition-all disabled:opacity-40"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
            <span>Trước</span>
          </button>

          <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
            {isLoading && <RefreshCw className="w-3 h-3 animate-spin" />}
            Trang {page} / {totalPages}
          </span>

          <button
            onClick={() => goToPage(page + 1)}
            disabled={page >= totalPages || isLoading}
            className="flex items-center gap-1 px-3 py-2 rounded-button bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 font-bold text-[11px] border-2 border-slate-200 dark:border-slate-600 transition-all disabled:opacity-40"
          >
            <span>Sau</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {exportRequest && (
        <ConfirmModal
          icon={
            <span className="w-12 h-12 rounded-2xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <FileSpreadsheet className="w-6 h-6" />
            </span>
          }
          title={`Xuất ${exportRequest.count} từ ra Excel?`}
          message={
            exportRequest.onlyPicked
              ? 'File gồm những từ bạn đang chọn.'
              : isFiltering
                ? 'File gồm những từ khớp tìm kiếm và bộ lọc đang bật.'
                : 'File gồm toàn bộ kho từ của bạn.'
          }
          confirmLabel="Xuất file"
          onConfirm={confirmExport}
          onCancel={() => setExportRequest(null)}
        />
      )}

      {selected && (
        <WordDetailModal
          word={selected.word}
          state={selected.state}
          dueAt={selected.dueAt}
          isFavorite={favorites.includes(String(selected.word.id))}
          onToggleFavorite={
            isSynced(String(selected.word.id))
              ? () => onToggleFavorite(String(selected.word.id))
              : undefined
          }
          position={selectedIndex >= 0 ? { index: selectedIndex, total: filtered.length } : undefined}
          onPrev={selectedIndex > 0 ? () => stepSelected(-1) : undefined}
          onNext={
            selectedIndex >= 0 && selectedIndex < filtered.length - 1
              ? () => stepSelected(1)
              : undefined
          }
          onWordUpdated={handleWordUpdated}
          onWordDeleted={handleWordDeleted}
          onClose={() => setSelected(null)}
        />
      )}
    </div>
  );
};
