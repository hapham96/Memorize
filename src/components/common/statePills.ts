import { SRSState } from '@/types';

/** The colours of a word's status pill, wherever a word is listed. */
export const STATE_PILLS: Record<SRSState, string> = {
  new: 'bg-slate-500/10 text-slate-600 dark:text-slate-300',
  learning: 'bg-amber-500/15 text-amber-700 dark:text-amber-300',
  review: 'bg-blue-500/15 text-blue-700 dark:text-blue-300',
  mastered: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300',
};
