import { useSyncExternalStore } from 'react';

/** The languages the app's UI is written in. Vocabulary content is not translated. */
export type Locale = 'vi' | 'en';

export const LOCALES: Locale[] = ['vi', 'en'];

/** What the server renders, and what the first client render hydrates against. */
export const FALLBACK_LOCALE: Locale = 'vi';

export function isLocale(value: unknown): value is Locale {
  return value === 'vi' || value === 'en';
}

/**
 * The browser's language when the learner has not picked one: Vietnamese if any
 * of the browser's preferred languages is Vietnamese, English otherwise. The
 * whole list is read, not just the first entry, because many Vietnamese
 * learners run an English-first browser with Vietnamese further down.
 */
export function detectBrowserLocale(): Locale {
  if (typeof navigator === 'undefined') return FALLBACK_LOCALE;
  const preferred = navigator.languages?.length ? navigator.languages : [navigator.language];
  return preferred.some((tag) => tag?.toLowerCase().startsWith('vi')) ? 'vi' : 'en';
}

/** The learner's choice wins; `null` means "follow the browser". */
export function resolveLocale(preference: Locale | null | undefined): Locale {
  return isLocale(preference) ? preference : detectBrowserLocale();
}

/** The language preference saved with the settings, read without importing storage. */
function readStoredPreference(): Locale | null {
  try {
    const raw = localStorage.getItem('memorize_settings');
    const language = raw ? JSON.parse(raw)?.language : null;
    return isLocale(language) ? language : null;
  } catch {
    return null;
  }
}

// A tiny external store, so any component can read the locale without a
// provider (the app has no Context; see CLAUDE.md) and non-React code can too.
let current: Locale | null = null;
const listeners = new Set<() => void>();

/** The active locale. On the client it is resolved on first read, before any paint that reads it. */
export function getLocale(): Locale {
  if (current === null) {
    if (typeof window === 'undefined') return FALLBACK_LOCALE;
    current = resolveLocale(readStoredPreference());
  }
  return current;
}

export function setLocale(locale: Locale): void {
  if (typeof document !== 'undefined') document.documentElement.lang = locale;
  if (locale === current) return;
  current = locale;
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/**
 * The active locale as React state. The server snapshot is the fallback, so a
 * hydrating render matches the HTML and the real locale follows right after.
 */
export function useLocale(): Locale {
  return useSyncExternalStore(subscribe, getLocale, () => FALLBACK_LOCALE);
}

/** The BCP 47 tag for `Intl` / `toLocale*String`. */
export function intlLocale(locale: Locale): string {
  return locale === 'en' ? 'en-US' : 'vi-VN';
}
