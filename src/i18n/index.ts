import { getLocale, Locale, useLocale } from './locale';
import addWord from './messages/addWord';
import app from './messages/app';
import auth from './messages/auth';
import battle from './messages/battle';
import chain from './messages/chain';
import common from './messages/common';
import data from './messages/data';
import guide from './messages/guide';
import home from './messages/home';
import lesson from './messages/lesson';
import library from './messages/library';
import mascot from './messages/mascot';
import nav from './messages/nav';
import notifications from './messages/notifications';
import onboarding from './messages/onboarding';
import practice from './messages/practice';
import profile from './messages/profile';
import quiz from './messages/quiz';
import settings from './messages/settings';
import stats from './messages/stats';
import story from './messages/story';
import wallet from './messages/wallet';

export * from './locale';

/**
 * Every namespace, each a `{ vi, en }` pair. A namespace file types `en` as
 * `typeof vi`, so a key missing from either language fails to compile.
 */
const catalogs = {
  addWord,
  app,
  auth,
  battle,
  chain,
  common,
  data,
  guide,
  home,
  lesson,
  library,
  mascot,
  nav,
  notifications,
  onboarding,
  practice,
  profile,
  quiz,
  settings,
  stats,
  story,
  wallet,
};

type Catalogs = typeof catalogs;
export type Messages = { [K in keyof Catalogs]: Catalogs[K]['vi'] };

const cache: Partial<Record<Locale, Messages>> = {};

export function getMessages(locale: Locale): Messages {
  if (!cache[locale]) {
    const built = {} as Record<string, unknown>;
    for (const [name, pair] of Object.entries(catalogs)) built[name] = pair[locale];
    cache[locale] = built as Messages;
  }
  return cache[locale]!;
}

/**
 * The UI copy for the active locale, re-rendering when it changes:
 * `const t = useT(); t.home.title`, `t.data.wordCount(n)`.
 */
export function useT(): Messages {
  return getMessages(useLocale());
}

/**
 * The same copy outside React (API clients, helpers). Read at call time, not at
 * module load, so a later language switch is honoured.
 */
export function tNow(): Messages {
  return getMessages(getLocale());
}
