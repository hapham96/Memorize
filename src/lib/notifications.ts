import { SRSData, SRSState, UserWordListItem, Word } from '@/types';

/**
 * Review reminders driven by the SRS due time (`dueAt` on the backend,
 * `nextReviewDate` locally). The open app only shows an in-app banner; the one
 * system notifications are Web Pushes the server sends (`public/sw.js`).
 */

/** Cap on remembered keys, so localStorage does not grow without bound. */
const MAX_REMEMBERED_KEYS = 300;

export type NotificationPermissionState =
  | 'unsupported'
  | 'default'
  | 'granted'
  | 'denied';

/**
 * The slice of `AppSettings` this module reads. Declared locally rather than
 * imported so `storage` can depend on this file without a cycle — `AppSettings`
 * satisfies it structurally.
 */
export interface ReminderSettings {
  notifications: boolean;
  reminderIntervalMinutes: number;
  quietHoursEnabled: boolean;
  quietHoursStart: number;
  quietHoursEnd: number;
}

export interface DueReminderItem {
  word: Word;
  /**
   * The due moment this reminder is about, ISO. Comes from `dueAt` on a backend
   * row and from `nextReviewDate` on a local SRS entry — the only two things a
   * reminder needs, which is why the whole `SRSData` is not carried here.
   */
  dueAt: string;
  /** A graduated meaning is due: a review. Otherwise it is only practice. */
  isReview: boolean;
  /** Identity of one scheduled due moment — changes when the word is rescheduled. */
  key: string;
}

export interface DueSnapshot {
  items: DueReminderItem[];
  /** Earliest future due time, used to wake the timer exactly on time. */
  nextDueAt: Date | null;
}

export interface ReminderState {
  /** ISO timestamp of the last reminder, for the min-interval throttle. */
  lastNotifiedAt: string | null;
  /** Due moments already announced, so one schedule never notifies twice. */
  notifiedKeys: string[];
}

export const EMPTY_REMINDER_STATE: ReminderState = {
  lastNotifiedAt: null,
  notifiedKeys: [],
};

export function isNotificationSupported(): boolean {
  return typeof window !== 'undefined' && 'Notification' in window;
}

export function getNotificationPermission(): NotificationPermissionState {
  if (!isNotificationSupported()) return 'unsupported';
  return Notification.permission;
}

/**
 * Must be called from a user gesture (a click) — browsers reject the prompt
 * otherwise. `SettingsModal` is the only caller for that reason.
 */
export async function requestNotificationPermission(): Promise<NotificationPermissionState> {
  if (!isNotificationSupported()) return 'unsupported';
  if (Notification.permission !== 'default') return Notification.permission;
  try {
    return await Notification.requestPermission();
  } catch (e) {
    console.warn('Notification permission request failed:', e);
    return Notification.permission;
  }
}

/**
 * Only words the user has actually started count as due for a reminder.
 * Untouched dataset words get a `nextReviewDate` of "now" from
 * `createInitialSRS`, so without this filter the very first reminder would
 * announce the entire vocabulary list.
 */
function isTracked(srs: SRSData): boolean {
  return srs.lastReviewed !== null || srs.userWordId !== undefined;
}

const isGraduated = (state?: SRSState) => state === 'review' || state === 'mastered';

/** A row cached before `reviewDueAt` was kept is judged by its one state. */
function hasReviewDue(item: UserWordListItem, nowMs: number): boolean {
  if (item.reviewDueAt === undefined) return isGraduated(item.state);
  return item.reviewDueAt !== null && Date.parse(item.reviewDueAt) <= nowMs;
}

export function reminderKey(wordId: string, dueAt: string): string {
  return `${wordId}@${dueAt}`;
}

/**
 * Splits the SRS map at `now` into what is already due and when the next word
 * falls due. Entries with an unparsable due date are skipped rather than
 * treated as due forever.
 *
 * Iterates the SRS map, not the word list: a word synced from the backend is
 * keyed by its numeric id and may have no counterpart in the local dataset, so
 * walking `allWords` would silently skip exactly the entries that carry a real
 * `dueAt`. `resolveWord` maps a key to something displayable and returns null
 * for entries the caller wants excluded (e.g. outside the focus categories).
 */
export function collectDueWords(
  srsMap: Record<string, SRSData>,
  resolveWord: (wordId: string) => Word | null,
  now: Date = new Date()
): DueSnapshot {
  const items: DueReminderItem[] = [];
  let nextDueMs = Infinity;
  const nowMs = now.getTime();

  Object.entries(srsMap).forEach(([wordId, srs]) => {
    if (!srs || !isTracked(srs)) return;

    const dueMs = new Date(srs.nextReviewDate).getTime();
    if (Number.isNaN(dueMs)) return;

    if (dueMs > nowMs) {
      if (dueMs < nextDueMs) nextDueMs = dueMs;
      return;
    }

    const word = resolveWord(wordId);
    if (!word) return;

    items.push({
      word,
      dueAt: srs.nextReviewDate,
      isReview: isGraduated(srs.state),
      key: reminderKey(wordId, srs.nextReviewDate),
    });
  });

  return {
    items,
    nextDueAt: Number.isFinite(nextDueMs) ? new Date(nextDueMs) : null,
  };
}

/**
 * The same split, over the account's cached word library.
 *
 * This is the primary source: the library covers every word on the account and
 * carries the backend's own `dueAt`, so reminders no longer depend on polling
 * `/reviews/due`. A row with no `dueAt` has no schedule to remind about, and an
 * unparsable one is skipped rather than treated as due forever.
 *
 * `resolveWord` gets the whole row so the caller can apply its focus filter, and
 * returns null for rows it wants excluded.
 */
export function collectDueFromLibrary(
  libraryItems: UserWordListItem[],
  resolveWord: (item: UserWordListItem) => Word | null,
  now: Date = new Date()
): DueSnapshot {
  const items: DueReminderItem[] = [];
  let nextDueMs = Infinity;
  const nowMs = now.getTime();

  libraryItems.forEach((libraryItem) => {
    const dueAt = libraryItem.dueAt;
    if (!dueAt) return;

    const dueMs = new Date(dueAt).getTime();
    if (Number.isNaN(dueMs)) return;

    if (dueMs > nowMs) {
      if (dueMs < nextDueMs) nextDueMs = dueMs;
      return;
    }

    const word = resolveWord(libraryItem);
    if (!word) return;

    items.push({
      word,
      dueAt,
      isReview: hasReviewDue(libraryItem, nowMs),
      key: reminderKey(word.id, dueAt),
    });
  });

  return {
    items,
    nextDueAt: Number.isFinite(nextDueMs) ? new Date(nextDueMs) : null,
  };
}

/** Handles ranges that wrap past midnight (e.g. 22:00 → 07:00). */
export function isWithinQuietHours(date: Date, settings: ReminderSettings): boolean {
  if (!settings.quietHoursEnabled) return false;

  const start = settings.quietHoursStart;
  const end = settings.quietHoursEnd;
  if (start === end) return false;

  const hour = date.getHours() + date.getMinutes() / 60;
  return start < end ? hour >= start && hour < end : hour >= start || hour < end;
}

export function canNotifyNow(
  settings: ReminderSettings,
  state: ReminderState,
  now: Date
): boolean {
  if (!settings.notifications) return false;
  if (isWithinQuietHours(now, settings)) return false;
  if (!state.lastNotifiedAt) return true;

  const elapsed = now.getTime() - new Date(state.lastNotifiedAt).getTime();
  const gap = Math.max(1, settings.reminderIntervalMinutes) * 60_000;
  // A clock that moved backwards (timezone change, manual set) must not lock
  // reminders out until it catches up again.
  return elapsed < 0 || elapsed >= gap;
}

export function markNotified(
  state: ReminderState,
  keys: string[],
  now: Date
): ReminderState {
  const known = new Set(state.notifiedKeys);
  const merged = [...state.notifiedKeys, ...keys.filter((key) => !known.has(key))];

  return {
    lastNotifiedAt: now.toISOString(),
    notifiedKeys: merged.slice(-MAX_REMEMBERED_KEYS),
  };
}
