import { tNow } from '@/i18n';

/** Days in the app are Vietnam (UTC+7) days, as the server counts them. */
const VN_OFFSET_MS = 7 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

const toVnDay = (time: number) => Math.floor((time + VN_OFFSET_MS) / DAY_MS);

/**
 * How many Vietnam days from today `iso` falls (negative: already past), or null
 * for a missing or unreadable date.
 */
export function daysFromToday(iso: string | null | undefined, now = Date.now()): number | null {
  if (!iso) return null;
  const time = Date.parse(iso);
  if (Number.isNaN(time)) return null;
  return toVnDay(time) - toVnDay(now);
}

/**
 * The first minute of the Vietnam day `days` from today: when the server makes a
 * word due that is scheduled in days.
 */
export function startOfDayIn(days: number, now = Date.now()): Date {
  return new Date((toVnDay(now) + days) * DAY_MS - VN_OFFSET_MS);
}

/**
 * "today", "tomorrow", or a short day/month date, in the active UI language — a
 * past date reads as today, since it is due now.
 */
export function describeDueDay(iso: string | null | undefined, now = Date.now()): string | null {
  const days = daysFromToday(iso, now);
  if (days === null) return null;
  const copy = tNow().library.dueDay;
  if (days <= 0) return copy.today;
  if (days === 1) return copy.tomorrow;
  const date = new Date(Date.parse(iso as string) + VN_OFFSET_MS);
  const dd = String(date.getUTCDate()).padStart(2, '0');
  const mm = String(date.getUTCMonth() + 1).padStart(2, '0');
  return copy.date(dd, mm);
}
