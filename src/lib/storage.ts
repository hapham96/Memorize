import { AccentId, DEFAULT_ACCENT } from './accent';
import type { StudyAim } from '@/data/studyAims';
import type { Locale } from '@/i18n/locale';
import {
  VocabularySet,
  CEFRLevel,
  UserProgress, LearningProgress,
  SRSData,
  UserWordListItem,
  Word,
  WordCategory,
} from '@/types';
import { AuthSession } from '@/types/auth';
import { generateAvatar } from '@/lib/avatar';
// `srs` imports nothing but types, so this cannot close a cycle back to here.
import { normalizeSRSState } from '@/lib/srs';
// Same for `word` — types only.
import { migrateStoredWord } from '@/lib/word';

const STORAGE_KEYS = {
  PROGRESS: 'memorize_user_progress',
  SRS: 'memorize_srs_data',
  SETTINGS: 'memorize_settings',
  CUSTOM_WORDS: 'memorize_custom_words',
  AUTH: 'memorize_auth',
  NOTIFICATION_PROMPT: 'memorize_notification_prompt',
  CATEGORIES: 'memorize_categories',
  WORD_LIBRARY: 'memorize_word_library',
  LEARNING: 'memorize_learning_progress',
  FAVORITES_UPLOADED: 'memorize_favorites_uploaded',
  CELEBRATED: 'memorize_celebrated',
  LIBRARY_COMPACT: 'memorize_library_compact',
  GROWTH: 'memorize_growth_snapshots',
  LESSON_PLAN: 'memorize_lesson_plan',
  GRADE_SKIPPED: 'memorize_grade_skipped',
};

/** Keys holding per-account data — scoped by user id, unlike AUTH and SETTINGS. */
const SCOPED_KEYS = [
  STORAGE_KEYS.PROGRESS,
  STORAGE_KEYS.LEARNING,
  STORAGE_KEYS.FAVORITES_UPLOADED,
  STORAGE_KEYS.SRS,
  STORAGE_KEYS.CUSTOM_WORDS,
  STORAGE_KEYS.NOTIFICATION_PROMPT,
  // `/vocabulary-sets` is authenticated, so the list may well be the account's
  // own — scoping costs one duplicated copy and rules out showing another user's.
  STORAGE_KEYS.CATEGORIES,
  STORAGE_KEYS.WORD_LIBRARY,
  STORAGE_KEYS.CELEBRATED,
  STORAGE_KEYS.GROWTH,
  STORAGE_KEYS.LESSON_PLAN,
  STORAGE_KEYS.GRADE_SKIPPED,
];

/**
 * Active account for reads/writes. Progress, SRS and custom words belong to one
 * account — without this every account would inherit whatever the previously
 * signed-in user left in localStorage.
 */
let activeUserId: number | null = null;

export function setStorageScope(userId: number | null): void {
  activeUserId = userId;
}

export function getStorageScope(): number | null {
  return activeUserId;
}

/**
 * Falls back to the unsuffixed key when the scope is unknown — a session whose
 * JWT carried no numeric `sub` still needs somewhere to store its data.
 */
function scopedKey(key: string): string {
  if (!SCOPED_KEYS.includes(key) || activeUserId === null) return key;
  return `${key}__u${activeUserId}`;
}

function readScoped(key: string): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(scopedKey(key));
}

function writeScoped(key: string, value: string): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(scopedKey(key), value);
}

export interface AppSettings {
  theme: 'light' | 'dark' | 'system';
  soundEnabled: boolean;
  /**
   * Memori's animations. Device-only — `/settings` has no field for it, and the
   * merge in `hydrateSettingsFromApi` keeps local-only fields as they are.
   */
  mascotAnimations: boolean;
  /**
   * Theme colour (see src/lib/accent.ts). Device-only — `/settings` has no
   * field for it, so the API merge leaves it as it is.
   */
  accent: AccentId;
  /**
   * UI language. `null` follows the browser (see src/i18n/locale.ts). Synced as
   * `/settings` `language`, but only once the learner has picked one.
   */
  language: Locale | null;
  /**
   * The learner's self-declared CEFR level, asked right after sign-up and
   * changeable in settings. `null` means the question has not been answered —
   * the app never guesses a level on the user's behalf.
   */
  cefrLevel: CEFRLevel | null;
  /** What the learner is learning for; `null` until they say. */
  studyAim: StudyAim | null;
  dailyGoal: number; // 5, 10, 20, 30
  /** Master switch for due-review reminders (in-app banner + browser notification). */
  notifications: boolean;
  /** Minimum gap between two reminders, so a large due batch cannot spam. */
  reminderIntervalMinutes: number;
  quietHoursEnabled: boolean;
  quietHoursStart: number; // hour of day, 0–23
  quietHoursEnd: number; // hour of day, 0–23; may wrap past midnight
}

export const DEFAULT_SETTINGS: AppSettings = {
  theme: 'light',
  soundEnabled: true,
  mascotAnimations: true,
  accent: DEFAULT_ACCENT,
  language: null,
  cefrLevel: null,
  studyAim: null,
  dailyGoal: 20,
  notifications: true,
  reminderIntervalMinutes: 60,
  quietHoursEnabled: true,
  quietHoursStart: 22,
  quietHoursEnd: 7,
};

/**
 * Every account starts empty — every number the UI shows must come from
 * something the user actually did.
 */
export function createEmptyUserProgress(
  userId: number | null,
  email: string,
  name: string
): UserProgress {
  return {
    name,
    email,
    userId,
    avatar: generateAvatar(name || email),
    dailyGoal: DEFAULT_SETTINGS.dailyGoal,
    wordsLearned: 0,
    masteredCount: 0,
    favorites: [],
  };
}

/**
 * Placeholder profile for the moment before an account's own data is read.
 * Nothing signed-in is ever rendered from it — it only keeps React state typed
 * and non-null until `loadAccountState` runs.
 */
export const DEFAULT_USER_PROGRESS: UserProgress = createEmptyUserProgress(null, '', '');

/**
 * Ids of the vocabulary set that used to ship with the app (`w1`, `w2`, …).
 * Custom words are keyed `custom_…` and backend words numerically, so this
 * shape can only have come from the removed dataset.
 */
const LEGACY_DATASET_ID = /^w\d+$/;

/** Fills in fields added after a profile was first written. */
function normalizeProgress(progress: UserProgress): UserProgress {
  return {
    ...progress,
    email: progress.email ?? '',
    userId: progress.userId ?? null,
    // Favourites pointing at the removed dataset can never resolve to a word.
    favorites: (progress.favorites ?? []).filter((id) => !LEGACY_DATASET_ID.test(id)),
  };
}

export function loadUserProgress(): UserProgress {
  if (typeof window === 'undefined') return DEFAULT_USER_PROGRESS;
  try {
    const data = readScoped(STORAGE_KEYS.PROGRESS);
    // An account with no local history starts from zero.
    if (!data) return createEmptyUserProgress(activeUserId, '', '');
    return normalizeProgress(JSON.parse(data));
  } catch {
    return createEmptyUserProgress(activeUserId, '', '');
  }
}

export function saveUserProgress(progress: UserProgress): void {
  if (typeof window === 'undefined') return;
  try {
    writeScoped(STORAGE_KEYS.PROGRESS, JSON.stringify(progress));
  } catch (e) {
    console.error('Failed to save user progress', e);
  }
}

/**
 * Drops SRS entries left over from the bundled dataset. Without this, an
 * account that ran an older build keeps counting words it no longer has —
 * inflating "mastered"/"learning" totals and raising reminders for words the
 * review screen cannot show.
 */
function pruneLegacyDatasetEntries(
  srsMap: Record<string, SRSData>
): { map: Record<string, SRSData>; pruned: boolean } {
  const entries = Object.entries(srsMap);
  const kept = entries.filter(([wordId]) => !LEGACY_DATASET_ID.test(wordId));
  if (kept.length === entries.length) return { map: srsMap, pruned: false };
  return { map: Object.fromEntries(kept), pruned: true };
}

/**
 * Rewrites any backend-spelled `state` to the app's own spelling.
 *
 * Builds before `normalizeSRSState` cast the wire status straight into
 * `SRSData.state`, so a device can hold `reviewing` where the app only ever
 * tests for `review` — the upcoming count and the library filter would keep
 * missing those words until they were reviewed again. Repaired on load and
 * written back, so it happens once per device.
 */
function normalizeStoredStates(
  srsMap: Record<string, SRSData>
): { map: Record<string, SRSData>; changed: boolean } {
  let changed = false;
  const entries = Object.entries(srsMap).map(([wordId, srs]) => {
    const state = normalizeSRSState(srs?.state);
    if (!state || state === srs.state) return [wordId, srs] as const;
    changed = true;
    return [wordId, { ...srs, state }] as const;
  });
  return changed ? { map: Object.fromEntries(entries), changed } : { map: srsMap, changed };
}

/**
 * The server's last answer, kept only so the badges have something to show
 * before the next one arrives. Never edited on this device.
 */
export function loadLearningProgress(): LearningProgress | null {
  if (typeof window === 'undefined') return null;
  try {
    const data = readScoped(STORAGE_KEYS.LEARNING);
    return data ? (JSON.parse(data) as LearningProgress) : null;
  } catch {
    return null;
  }
}

export function saveLearningProgress(progress: LearningProgress): void {
  try {
    writeScoped(STORAGE_KEYS.LEARNING, JSON.stringify(progress));
  } catch (e) {
    console.error('Failed to save learning progress', e);
  }
}

/** Whether this device already sent its pre-server favorites up. */
export function hasUploadedFavorites(): boolean {
  return readScoped(STORAGE_KEYS.FAVORITES_UPLOADED) === '1';
}

export function markFavoritesUploaded(): void {
  writeScoped(STORAGE_KEYS.FAVORITES_UPLOADED, '1');
}

export function loadSRSData(): Record<string, SRSData> {
  if (typeof window === 'undefined') return {};
  try {
    const data = readScoped(STORAGE_KEYS.SRS);
    // No seeding: an account only has SRS entries for words it actually added.
    if (!data) return {};

    const { map: kept, pruned } = pruneLegacyDatasetEntries(JSON.parse(data));
    const { map, changed } = normalizeStoredStates(kept);
    if (pruned || changed) saveSRSData(map);
    return map;
  } catch {
    return {};
  }
}

export function saveSRSData(srsMap: Record<string, SRSData>): void {
  if (typeof window === 'undefined') return;
  try {
    writeScoped(STORAGE_KEYS.SRS, JSON.stringify(srsMap));
  } catch (e) {
    console.error('Failed to save SRS data', e);
  }
}

export function loadSettings(): AppSettings {
  if (typeof window === 'undefined') return DEFAULT_SETTINGS;
  try {
    const data = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    if (!data) return DEFAULT_SETTINGS;
    // Settings stored before a field existed must still come back complete —
    // an undefined `reminderIntervalMinutes` would make the throttle NaN.
    return { ...DEFAULT_SETTINGS, ...JSON.parse(data) };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: AppSettings): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
  } catch (e) {
    console.error('Failed to save settings', e);
  }
}

export function loadCustomWords(): Word[] {
  if (typeof window === 'undefined') return [];
  try {
    const data = readScoped(STORAGE_KEYS.CUSTOM_WORDS);
    if (!data) return [];

    const parsed = JSON.parse(data);
    if (!Array.isArray(parsed)) return [];
    // A word stored before `vietnamese` was folded into `definition` keeps its
    // meaning — see `migrateStoredWord`.
    return parsed.map(migrateStoredWord);
  } catch {
    return [];
  }
}

export function saveCustomWords(customWords: Word[]): void {
  if (typeof window === 'undefined') return;
  try {
    writeScoped(STORAGE_KEYS.CUSTOM_WORDS, JSON.stringify(customWords));
  } catch (e) {
    console.error('Failed to save custom words', e);
  }
}

/**
 * The vocabulary set list from `GET /vocabulary-sets`. Fetched once per
 * sign-in and read from here on every later render, so a category chip never
 * waits on the network — and an offline session still filters and labels
 * words.
 */
export function loadCategories(): VocabularySet[] {
  if (typeof window === 'undefined') return [];
  try {
    const data = readScoped(STORAGE_KEYS.CATEGORIES);
    if (!data) return [];

    const parsed = JSON.parse(data);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveCategories(categories: VocabularySet[]): void {
  if (typeof window === 'undefined') return;
  try {
    writeScoped(STORAGE_KEYS.CATEGORIES, JSON.stringify(categories));
  } catch (e) {
    console.error('Failed to save categories', e);
  }
}

/**
 * Bumped whenever a cached row's shape changes. An older payload is dropped
 * rather than read with missing fields.
 *
 * v2: rows written before `normalizeSRSState` dropped the backend's
 * `reviewing` status on the floor, leaving `state` undefined — every graduated
 * word in such a copy shows no pill and counts under the wrong filter, so the
 * copy is refetched instead of read.
 *
 * v3: rows written before `WordMeaning.definitionId` existed carry senses with
 * no backend id, and the detail view cannot edit or delete a sense it cannot
 * address — so such a copy is refetched rather than read as uneditable.
 *
 * v4: rows gained `vocabularySetId`, which the set filter reads.
 */
// 5: rows carry `graduatedAt`, and `addedAt` is the earliest meaning's.
// 6: meanings carry `meaningVi`.
const WORD_LIBRARY_CACHE_VERSION = 6;

export interface WordLibraryCache {
  version: number;
  /** When the pages were read, for the "cập nhật lúc …" hint and nothing else. */
  fetchedAt: number;
  items: UserWordListItem[];
}

/**
 * The account's whole word library, as last read from `GET /words`.
 *
 * The library only changes when the account adds words, so it is read once and
 * kept — `addWord`/`addWordsBulk` drop it, and nothing else does. Returns null
 * when there is no usable copy, which is the signal to fetch.
 */
export function loadWordLibraryCache(): WordLibraryCache | null {
  if (typeof window === 'undefined') return null;
  try {
    const data = readScoped(STORAGE_KEYS.WORD_LIBRARY);
    if (!data) return null;

    const parsed = JSON.parse(data) as WordLibraryCache;
    if (parsed?.version !== WORD_LIBRARY_CACHE_VERSION) return null;
    if (!Array.isArray(parsed.items)) return null;

    return {
      ...parsed,
      fetchedAt: parsed.fetchedAt ?? 0,
      // `withLocalOnly` puts locally added words in here too, so a cached row
      // can carry the legacy `vietnamese` and nothing else.
      items: parsed.items.map((item) => ({ ...item, word: migrateStoredWord(item.word) })),
    };
  } catch {
    return null;
  }
}

/**
 * `fetchedAt` is passed through when an existing copy is only being patched, so
 * a row rewrite does not pose as a fresh read of the library.
 */
export function saveWordLibraryCache(items: UserWordListItem[], fetchedAt?: number): void {
  if (typeof window === 'undefined') return;
  try {
    const payload: WordLibraryCache = {
      version: WORD_LIBRARY_CACHE_VERSION,
      fetchedAt: fetchedAt ?? Date.now(),
      items,
    };
    writeScoped(STORAGE_KEYS.WORD_LIBRARY, JSON.stringify(payload));
  } catch (e) {
    // A large library can exceed the localStorage quota; the screen still works
    // from the fetched list, it just has to fetch again next time.
    console.warn('Failed to cache word library', e);
  }
}

export function clearWordLibraryCache(): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.removeItem(scopedKey(STORAGE_KEYS.WORD_LIBRARY));
  } catch (e) {
    console.error('Failed to clear word library cache', e);
  }
}

/**
 * Which due moments have already been announced, per account. Kept out of
 * `AppSettings` because it is bookkeeping, not a user preference.
 */
/** How often the app has asked to turn notifications on. */
export interface NotificationPromptState {
  asks: number;
  lastAskedAt: string | null;
  /** The old "Bật nhắc" row was closed for good; kept so that stays true. */
  rowDismissed: boolean;
  /** The first sitting ended, so the Reminder Row may show. */
  rowUnlocked: boolean;
  /** How many times the Reminder Row's ✕ was used; the third hides it for good. */
  rowCloses: number;
  /** The Reminder Row stays hidden until this time. */
  rowHiddenUntil: string | null;
  /** The iPhone install screen was shown at the end of the first sitting. */
  installScreenShown: boolean;
  /** `installed_app_open` was already sent. */
  installedReported: boolean;
  /** `notification_unsupported` was already sent. */
  unsupportedReported: boolean;
}

export function loadNotificationPrompt(): NotificationPromptState {
  const empty: NotificationPromptState = {
    asks: 0,
    lastAskedAt: null,
    rowDismissed: false,
    rowUnlocked: false,
    rowCloses: 0,
    rowHiddenUntil: null,
    installScreenShown: false,
    installedReported: false,
    unsupportedReported: false,
  };
  try {
    const data = readScoped(STORAGE_KEYS.NOTIFICATION_PROMPT);
    return data ? { ...empty, ...JSON.parse(data) } : empty;
  } catch {
    return empty;
  }
}

export function saveNotificationPrompt(state: NotificationPromptState): void {
  try {
    writeScoped(STORAGE_KEYS.NOTIFICATION_PROMPT, JSON.stringify(state));
  } catch (e) {
    console.error('Failed to save notification prompt state', e);
  }
}

/** Wipes only the active account's data, leaving other accounts and the session intact. */
export function clearScopedData(): void {
  if (typeof window === 'undefined') return;
  try {
    SCOPED_KEYS.forEach((key) => localStorage.removeItem(scopedKey(key)));
  } catch (e) {
    console.error('Failed to clear account data', e);
  }
}

/**
 * The whole library is the account's own words — there is no bundled dataset,
 * so a new account legitimately starts with nothing.
 */
export function loadAllWords(): Word[] {
  return loadCustomWords();
}

/**
 * Returns the stored session, or null when there is none / it has expired.
 * An expired session is dropped so the app falls back to unauthenticated calls
 * instead of sending a token the backend will reject.
 */
export function loadAuthSession(): AuthSession | null {
  if (typeof window === 'undefined') return null;
  try {
    const data = localStorage.getItem(STORAGE_KEYS.AUTH);
    if (!data) return null;

    const session = JSON.parse(data) as AuthSession;
    if (!session?.accessToken) return null;

    if (session.expiresAt && session.expiresAt <= Date.now()) {
      clearAuthSession();
      return null;
    }

    return session;
  } catch {
    return null;
  }
}

/**
 * A Battle invite code from the URL, held until there is a session to use it
 * with. sessionStorage rather than localStorage: it only has to survive the
 * sign-in screen in this tab, and must not resurface in some later visit.
 */
const PENDING_BATTLE_CODE_KEY = 'memorize_pending_battle_code';

export function savePendingBattleCode(code: string): void {
  if (typeof window === 'undefined') return;
  try {
    sessionStorage.setItem(PENDING_BATTLE_CODE_KEY, code);
  } catch {
    // Storage blocked (private mode): the invite simply won't outlive a sign-in.
  }
}

/** Returns the pending code and forgets it, so an invite opens the Battle once. */
export function takePendingBattleCode(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    const code = sessionStorage.getItem(PENDING_BATTLE_CODE_KEY);
    sessionStorage.removeItem(PENDING_BATTLE_CODE_KEY);
    return code;
  } catch {
    return null;
  }
}

/**
 * Whether this account follows the Daily Lesson, as last seen here, so Home does
 * not show the other button until the server has answered.
 */
export function hasLessonPlan(): boolean {
  return readScoped(STORAGE_KEYS.LESSON_PLAN) === '1';
}

export function saveHasLessonPlan(hasPlan: boolean): void {
  writeScoped(STORAGE_KEYS.LESSON_PLAN, hasPlan ? '1' : '0');
}

/** Whether "Để sau" was tapped on the grade question here, so Home asks instead. */
export function hasSkippedGrade(): boolean {
  return readScoped(STORAGE_KEYS.GRADE_SKIPPED) === '1';
}

export function saveGradeSkipped(): void {
  writeScoped(STORAGE_KEYS.GRADE_SKIPPED, '1');
}

export function saveAuthSession(session: AuthSession): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEYS.AUTH, JSON.stringify(session));
  } catch (e) {
    console.error('Failed to save auth session', e);
  }
}

export function clearAuthSession(): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.removeItem(STORAGE_KEYS.AUTH);
  } catch (e) {
    console.error('Failed to clear auth session', e);
  }
}


/**
 * The day (YYYY-MM-DD) each once-a-day celebration last played for this
 * account, so reopening the app does not throw the same confetti twice.
 */
type CelebrationKind = 'goal';

function readCelebrated(): Partial<Record<CelebrationKind, string>> {
  try {
    return JSON.parse(readScoped(STORAGE_KEYS.CELEBRATED) || '{}');
  } catch {
    return {};
  }
}

export function hasCelebrated(kind: CelebrationKind, day: string): boolean {
  return readCelebrated()[kind] === day;
}

export function markCelebrated(kind: CelebrationKind, day: string): void {
  writeScoped(STORAGE_KEYS.CELEBRATED, JSON.stringify({ ...readCelebrated(), [kind]: day }));
}

/** The word library's compact list, a device preference (not per account). */
export function loadLibraryCompact(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return localStorage.getItem(STORAGE_KEYS.LIBRARY_COMPACT) === '1';
  } catch {
    return false;
  }
}

export function saveLibraryCompact(isCompact: boolean): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEYS.LIBRARY_COMPACT, isCompact ? '1' : '0');
  } catch {
    // A full or blocked storage only costs the preference.
  }
}

/**
 * One day's mastered and due counts, as the library stood the last time the
 * app looked that day. The server keeps no history of either, so the growth
 * chart can only draw them from these.
 */
export interface GrowthSnapshot {
  mastered: number;
  due: number;
}

/** Keyed by Vietnam day, `YYYY-MM-DD`. */
export type GrowthSnapshots = Record<string, GrowthSnapshot>;

/** How many days of snapshots are kept — the chart's longest range. */
const GROWTH_KEEP_DAYS = 90;

export function loadGrowthSnapshots(): GrowthSnapshots {
  if (typeof window === 'undefined') return {};
  try {
    const data = readScoped(STORAGE_KEYS.GROWTH);
    const parsed = data ? JSON.parse(data) : {};
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
  } catch {
    return {};
  }
}

/** Records today's counts, overwriting an earlier reading of the same day. */
export function saveGrowthSnapshot(day: string, snapshot: GrowthSnapshot): GrowthSnapshots {
  const all = { ...loadGrowthSnapshots(), [day]: snapshot };
  const kept = Object.keys(all)
    .sort()
    .slice(-GROWTH_KEEP_DAYS)
    .reduce<GrowthSnapshots>((acc, key) => {
      acc[key] = all[key];
      return acc;
    }, {});
  if (typeof window !== 'undefined') {
    try {
      writeScoped(STORAGE_KEYS.GROWTH, JSON.stringify(kept));
    } catch (e) {
      console.error('Failed to save growth snapshot', e);
    }
  }
  return kept;
}
