'use client';

import React from 'react';
import { Mascot } from '@/components/mascot/Mascot';
import type { LessonMessages } from '@/i18n/messages/lesson';
import { LessonGrade } from '@/types/lesson';
import { choiceClass, idleClass, quietClass } from './styles';

const GRADES: LessonGrade[] = ['10', '11', '12', 'other'];

/** The one first question. Answering it goes straight on. */
export const GradeChoices: React.FC<{
  t: LessonMessages;
  isBusy: boolean;
  onPick: (grade: LessonGrade) => void;
  /** "Để sau". Left out where the question can be passed by anyway. */
  onLater?: () => void;
}> = ({ t, isBusy, onPick, onLater }) => (
  <div className="space-y-4 text-center">
    <Mascot mood="wave" size={88} className="mx-auto" />
    <div className="space-y-1">
      <h2 className="text-2xl font-black text-slate-900 dark:text-slate-100">{t.gradeQuestion}</h2>
      <p className="text-sm text-slate-600 dark:text-slate-300">{t.gradeWhy}</p>
    </div>
    <div className="space-y-2">
      {GRADES.map((grade) => (
        <button
          key={grade}
          type="button"
          disabled={isBusy}
          onClick={() => onPick(grade)}
          className={`${choiceClass} ${idleClass} !text-center text-lg !font-extrabold active:scale-[0.98] disabled:opacity-50`}
        >
          {t.grades[grade]}
        </button>
      ))}
    </div>
    {onLater && (
      <button type="button" disabled={isBusy} onClick={onLater} className={quietClass}>
        {t.later}
      </button>
    )}
  </div>
);
