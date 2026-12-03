import { UserWordListItem } from '@/types';
import { vietnamDay } from '@/lib/celebrate';
import { daysFromToday } from '@/lib/dueDay';
import { GrowthSnapshot, GrowthSnapshots, saveGrowthSnapshot } from '@/lib/storage';

/**
 * Vocabulary Growth, one point per Vietnam day.
 *
 * `added` and `learned` are rebuilt from the library for any range: every row
 * carries when it was added and when it first got past the learning steps. The
 * server keeps no history of `mastered` or `due`, so those exist only for days
 * this device recorded a snapshot (null elsewhere), and for today.
 */
export interface GrowthPoint {
  date: string;
  added: number;
  learned: number;
  mastered: number | null;
  due: number | null;
}

/** A timestamp's Vietnam day, `YYYY-MM-DD`; null when unreadable. */
function dayOf(iso: string | null | undefined): string | null {
  if (!iso) return null;
  const time = Date.parse(iso);
  return Number.isNaN(time) ? null : vietnamDay(time);
}

/** Today's mastered and due counts, read off the library as it stands. */
export function currentSnapshot(items: UserWordListItem[]): GrowthSnapshot {
  let mastered = 0;
  let due = 0;
  items.forEach((item) => {
    if (item.state === 'mastered') mastered += 1;
    const days = daysFromToday(item.reviewDueAt);
    if (days !== null && days <= 0) due += 1;
  });
  return { mastered, due };
}

/** Records today's snapshot for the account in scope; returns every kept one. */
export function recordGrowthSnapshot(items: UserWordListItem[]): GrowthSnapshots {
  return saveGrowthSnapshot(vietnamDay(), currentSnapshot(items));
}

/** The last `days` Vietnam days, oldest first, ending today. */
function lastDays(days: number, now = Date.now()): string[] {
  const DAY_MS = 24 * 60 * 60 * 1000;
  return Array.from({ length: days }, (_, i) => vietnamDay(now - (days - 1 - i) * DAY_MS));
}

export function buildGrowthSeries(
  items: UserWordListItem[],
  snapshots: GrowthSnapshots,
  days: number,
): GrowthPoint[] {
  const today = vietnamDay();
  // A row without a date is one this device added and the server has not
  // reported yet: it counts from today.
  const addedDays = items.map((item) => dayOf(item.addedAt) ?? today).sort();
  // A graduated word with no date was graduated on this device after the
  // library was read (see patchCachedUserWord): today is the closest guess.
  const learnedDays = items
    .map((item) => {
      const graduated = dayOf(item.graduatedAt);
      if (graduated) return graduated;
      const isGraduated = item.state === 'review' || item.state === 'mastered';
      return isGraduated ? today : null;
    })
    .filter((day): day is string => day !== null)
    .sort();
  const now = currentSnapshot(items);

  /** How many of the sorted `list` fall on or before `day`. */
  const countThrough = (list: string[], day: string) => {
    let n = 0;
    while (n < list.length && list[n] <= day) n += 1;
    return n;
  };

  return lastDays(days).map((date) => {
    const snapshot = date === today ? now : snapshots[date];
    return {
      date,
      added: countThrough(addedDays, date),
      learned: countThrough(learnedDays, date),
      mastered: snapshot ? snapshot.mastered : null,
      due: snapshot ? snapshot.due : null,
    };
  });
}
