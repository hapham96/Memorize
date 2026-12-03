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

/** "hôm nay", "ngày mai", or `dd/mm` — a past date reads as today, since it is due now. */
export function describeDueDay(iso: string | null | undefined, now = Date.now()): string | null {
  const days = daysFromToday(iso, now);
  if (days === null) return null;
  if (days <= 0) return 'hôm nay';
  if (days === 1) return 'ngày mai';
  const date = new Date(Date.parse(iso as string) + VN_OFFSET_MS);
  const dd = String(date.getUTCDate()).padStart(2, '0');
  const mm = String(date.getUTCMonth() + 1).padStart(2, '0');
  return `${dd}/${mm}`;
}
