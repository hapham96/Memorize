'use client';

import React, { useState } from 'react';
import {
  BookMarked,
  BookOpen,
  CalendarCheck,
  ChevronRight,
  GraduationCap,
  LogOut,
  Settings,
  Target,
} from 'lucide-react';
import { UserProgress, LearningProgress } from '@/types';
import { AppSettings } from '@/lib/storage';
import { LEVEL_BANDS, STUDY_AIMS } from '@/data/studyAims';
import { soundFX } from '@/lib/audio';
import { LessonGrade } from '@/types/lesson';
import { useT } from '@/i18n';
import { LearningProfile, LearningProfileModal } from './LearningProfileModal';

interface ProfileScreenProps {
  progress: UserProgress;
  learning: LearningProgress | null;
  /** The learning profile (aim, level, daily goal) is read from here. */
  settings: AppSettings;
  onUpdateLearningProfile: (profile: LearningProfile) => void;
  /** The account's word count for the library row; null until known. */
  wordCount: number | null;
  /** The word library is a screen of this tab. */
  onOpenLibrary: () => void;
  /** App preferences — appearance, reminders, privacy, support. */
  onOpenSettings: () => void;
  /** Account information: name and password. */
  onEditProfile: () => void;
  onLogout: () => void;
  /** The Daily Lesson's grade; null until chosen. */
  grade: LessonGrade | null;
  onPickGrade: () => void;
}

/**
 * One surface per group, as on the Stats tab. Cards sit side by side on the
 * glass pane rather than nested: a panel inside a card lands on the same glass
 * tint as the card and disappears in light mode, and turns muddy in dark.
 */
const CARD =
  'bg-white dark:bg-slate-800 rounded-card border-clay border-blue-200 dark:border-slate-700 shadow-clay-sm';

const SectionTitle: React.FC<{ children: React.ReactNode; action?: React.ReactNode }> = ({
  children,
  action,
}) => (
  <div className="flex items-center justify-between px-1 mb-2">
    <h3 className="text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">
      {children}
    </h3>
    {action}
  </div>
);

/** One row of the profile's list, as in a native settings screen. */
const ListRow: React.FC<{
  icon: React.ReactNode;
  label: string;
  detail?: string;
  onClick: () => void;
  tone?: 'default' | 'danger';
}> = ({ icon, label, detail, onClick, tone = 'default' }) => (
  <button
    type="button"
    onClick={() => {
      soundFX.playPop();
      onClick();
    }}
    className="w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-slate-500/5 dark:hover:bg-white/5 transition-colors"
  >
    <span
      className={`w-9 h-9 shrink-0 rounded-xl flex items-center justify-center ${
        tone === 'danger'
          ? 'bg-red-500/10 text-red-600 dark:bg-red-500/15 dark:text-red-400'
          : 'bg-blue-600/10 text-blue-600 dark:bg-blue-400/15 dark:text-blue-300'
      }`}
    >
      {icon}
    </span>
    <span
      className={`min-w-0 flex-1 text-sm font-semibold ${
        tone === 'danger' ? 'text-red-600 dark:text-red-400' : 'text-slate-800 dark:text-slate-100'
      }`}
    >
      {label}
    </span>
    {detail && <span className="shrink-0 text-xs font-medium text-slate-500 dark:text-slate-400">{detail}</span>}
    {tone !== 'danger' && <ChevronRight className="w-4 h-4 shrink-0 text-slate-400 dark:text-slate-500" />}
  </button>
);

/**
 * Cá nhân: who the learner is and what they are learning for. App preferences
 * live in Settings, reached from the list here and the gear in the header.
 */
export const ProfileScreen: React.FC<ProfileScreenProps> = ({
  progress,
  learning,
  settings,
  onUpdateLearningProfile,
  wordCount,
  onOpenLibrary,
  onOpenSettings,
  onEditProfile,
  onLogout,
  grade,
  onPickGrade,
}) => {
  const t = useT();
  const [isEditingLearning, setIsEditingLearning] = useState(false);
  const openLearningEditor = () => setIsEditingLearning(true);

  const levelPercent = learning
    ? Math.round((learning.xpIntoLevel / learning.xpPerLevel) * 100)
    : 0;
  const aim = STUDY_AIMS.find((option) => option.id === settings.studyAim);
  const band = settings.cefrLevel
    ? LEVEL_BANDS.find((option) => option.covers.includes(settings.cefrLevel!))
    : undefined;

  return (
    <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-5 py-4 pb-28 lg:pb-8">
      <div className="mx-auto w-full max-w-2xl space-y-5">
        <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">{t.profile.title}</h2>

        {/* Who: opens the account (name, password). */}
        <button
          type="button"
          onClick={onEditProfile}
          aria-label={t.profile.accountInfo}
          className={`${CARD} w-full flex items-center gap-4 p-4 text-left active:scale-[0.99] transition-transform`}
        >
          <img
            src={progress.avatar}
            alt=""
            className="w-16 h-16 shrink-0 rounded-full object-cover ring-4 ring-white/70 dark:ring-slate-700"
          />
          <span className="min-w-0 flex-1">
            <span className="block text-lg font-extrabold text-slate-900 dark:text-slate-100 truncate">
              {progress.name}
            </span>
            <span className="block text-xs text-slate-500 dark:text-slate-400 truncate">{progress.email}</span>
            {band && (
              <span className="mt-1.5 inline-block px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 text-[11px] font-bold">
                {t.data.levelBands[band.value].label}
              </span>
            )}
          </span>
          <ChevronRight className="w-5 h-5 shrink-0 text-slate-400 dark:text-slate-500" />
        </button>

        {/* Progress: level and XP into it. */}
        <section>
          <SectionTitle>{t.profile.progressTitle}</SectionTitle>
          <div className={`${CARD} p-4`}>
            <div className="flex items-center gap-3">
              <span className="w-11 h-11 shrink-0 rounded-2xl bg-blue-600 text-white flex flex-col items-center justify-center leading-none">
                <span className="text-[9px] font-bold opacity-80">{t.profile.levelBadge}</span>
                <span className="text-base font-black tabular-nums">{learning?.level ?? '–'}</span>
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-baseline justify-between gap-2 tabular-nums">
                  <span className="text-sm font-bold text-slate-900 dark:text-slate-100">
                    {learning ? `${learning.xpIntoLevel} / ${learning.xpPerLevel} XP` : '– XP'}
                  </span>
                  {learning && (
                    <span className="text-xs text-slate-500 dark:text-slate-400">
                      {t.profile.xpLeft(learning.xpPerLevel - learning.xpIntoLevel)}
                    </span>
                  )}
                </div>
                <div
                  role="progressbar"
                  aria-label={t.profile.levelProgress}
                  aria-valuenow={levelPercent}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  className="mt-2 w-full bg-slate-500/15 dark:bg-white/10 h-2 rounded-full overflow-hidden"
                >
                  <div
                    className="bg-blue-600 dark:bg-blue-400 h-full rounded-full transition-all duration-500"
                    style={{ width: `${levelPercent}%` }}
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Learning profile: what the welcome screen asked. The grade picks the
            Daily Lesson's words; the other three are edited together. */}
        <section>
          <SectionTitle>{t.profile.learningProfile}</SectionTitle>
          <div className={`${CARD} divide-y divide-slate-500/10 dark:divide-white/10 overflow-hidden`}>
            <ListRow
              icon={<BookOpen className="w-[18px] h-[18px]" />}
              label={t.lesson.gradeRow}
              detail={grade ? t.lesson.grades[grade] : t.profile.notChosen}
              onClick={onPickGrade}
            />
            <ListRow
              icon={<Target className="w-[18px] h-[18px]" />}
              label={t.profile.studyAim}
              detail={aim ? t.data.studyAims[aim.id].label : t.profile.notChosen}
              onClick={openLearningEditor}
            />
            <ListRow
              icon={<GraduationCap className="w-[18px] h-[18px]" />}
              label={t.profile.currentLevel}
              detail={
                band
                  ? `${t.data.levelBands[band.value].label} (${t.data.levelBands[band.value].hint})`
                  : t.profile.notChosen
              }
              onClick={openLearningEditor}
            />
            <ListRow
              icon={<CalendarCheck className="w-[18px] h-[18px]" />}
              label={t.profile.dailyGoal}
              detail={t.data.wordCount(settings.dailyGoal)}
              onClick={openLearningEditor}
            />
          </div>
        </section>

        <div className={`${CARD} divide-y divide-slate-500/10 dark:divide-white/10 overflow-hidden`}>
          <ListRow
            icon={<BookMarked className="w-[18px] h-[18px]" />}
            label={t.profile.wordLibrary}
            detail={wordCount === null ? undefined : t.data.wordCount(wordCount)}
            onClick={onOpenLibrary}
          />
          <ListRow icon={<Settings className="w-[18px] h-[18px]" />} label={t.profile.settings} onClick={onOpenSettings} />
        </div>

        <div className={`${CARD} overflow-hidden`}>
          <ListRow icon={<LogOut className="w-[18px] h-[18px]" />} label={t.profile.logout} onClick={onLogout} tone="danger" />
        </div>
      </div>

      {isEditingLearning && (
        <LearningProfileModal
          initial={{
            studyAim: settings.studyAim,
            cefrLevel: settings.cefrLevel,
            dailyGoal: settings.dailyGoal,
          }}
          onSave={(profile) => {
            onUpdateLearningProfile(profile);
            setIsEditingLearning(false);
          }}
          onClose={() => setIsEditingLearning(false)}
        />
      )}
    </div>
  );
};
