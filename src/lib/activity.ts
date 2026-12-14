import { ActivityDay } from '@/types';
import type { Locale } from '@/i18n/locale';

/** A server day is a bare date; reading it as UTC keeps that date anywhere. */
export function toUtcDate(day: string): Date {
  return new Date(`${day}T00:00:00Z`);
}

/** `0` = Monday … `6` = Sunday, the column order of the heatmap. */
export function weekdayColumn(day: string): number {
  return (toUtcDate(day).getUTCDay() + 6) % 7;
}

/** A short day label: `d/m` in Vietnamese, `m/d` in English. Weekday labels live in `stats.heatmap`. */
export function formatDay(day: string, locale: Locale = 'vi'): string {
  const date = toUtcDate(day);
  const d = date.getUTCDate();
  const m = date.getUTCMonth() + 1;
  return locale === 'en' ? `${m}/${d}` : `${d}/${m}`;
}

export function totalReviewsIn(days: ActivityDay[]): number {
  return days.reduce((sum, d) => sum + d.count, 0);
}
