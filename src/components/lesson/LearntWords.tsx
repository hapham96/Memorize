import React from 'react';
import { shownMeaning } from '@/lib/word';
import { LessonMeaning } from '@/types/lesson';
import { cardClass } from './styles';

/** The words of a finished lesson, each with its meaning. */
export const LearntWords: React.FC<{
  words: { headword: string; meanings: LessonMeaning[] }[];
}> = ({ words }) => (
  <ul className={`${cardClass} px-4 divide-y divide-slate-500/15 dark:divide-white/10`}>
    {words.map(({ headword, meanings }) => (
      <li key={headword} className="flex items-baseline justify-between gap-3 py-2.5">
        <b lang="en" className="shrink-0 max-w-[50%] break-words text-slate-900 dark:text-slate-100">
          {headword}
        </b>
        <span className="text-right text-sm text-slate-600 dark:text-slate-300">
          {shownMeaning(meanings[0]).large}
        </span>
      </li>
    ))}
  </ul>
);
