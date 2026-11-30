'use client';

import React from 'react';
import { Flame, Zap, Settings, Coins } from 'lucide-react';
import { LearningProgress, UserProgress } from '@/types';
import { Mascot } from '@/components/mascot/Mascot';

interface HeaderBarProps {
  progress: UserProgress;
  learning: LearningProgress | null;
  onOpenProgress: () => void;
  onOpenSettings: () => void;
  onOpenAddWord?: () => void;
  /** Null while xu is switched off: then there is no wallet to show. */
  xuBalance?: number | null;
  onOpenWallet?: () => void;
}

export const HeaderBar: React.FC<HeaderBarProps> = ({
  progress,
  learning,
  onOpenProgress,
  onOpenSettings,
  onOpenAddWord,
  xuBalance = null,
  onOpenWallet,
}) => {
  const levelPercent = learning ? (learning.xpIntoLevel / learning.xpPerLevel) * 100 : 0;

  return (
    <header className="shrink-0 px-3 md:px-8 py-3.5 flex items-center justify-between gap-2 bg-blue-50 dark:bg-slate-900 z-30 border-b-clay border-blue-200 dark:border-slate-800 transition-all duration-300">
      {/* User Greeting & Level */}
      <div className="flex items-center gap-2 md:gap-3 min-w-0">
        <div className="relative shrink-0 group cursor-pointer">
          <img
            src={progress.avatar}
            alt={progress.name}
            className="w-10 h-10 md:w-11 md:h-11 rounded-full object-cover border-clay border-blue-300 dark:border-blue-500 shadow-clay-sm transition-transform duration-300 ease-clay group-hover:scale-105"
          />
          <span className="absolute -bottom-1.5 -right-1.5 bg-blue-600 text-white text-[10px] font-extrabold px-1.5 py-0.5 rounded-full shadow-clay-sm border-2 border-white dark:border-slate-900">
            L{learning?.level ?? '–'}
          </span>
        </div>
        <div className="hidden sm:block min-w-0">
          <h2 className="text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-300 font-bold flex items-center gap-1">
            <span>Xin chào!</span>
            <Mascot mood="wave" size={16} interactive={false} />
          </h2>
          <p className="text-sm md:text-base font-extrabold text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
            <span className="truncate">{progress.name}</span>
          </p>
        </div>
      </div>

      {/* Badges: Streak, XP, Add Word & Settings */}
      <div className="shrink-0 flex items-center gap-1.5 md:gap-3">
        <div className="flex items-center gap-1.5 px-2 md:px-3 py-1.5 rounded-full bg-clay-butter dark:bg-amber-500/25 border-2 border-amber-300 dark:border-amber-500/50 text-amber-700 dark:text-amber-300 text-xs font-extrabold shadow-clay-sm hover:scale-105 transition-transform duration-200 ease-clay">
          <Flame className="w-4 h-4 fill-amber-500 text-amber-500 animate-pulse" />
          <span>{learning ? `${learning.streak}d` : '–'}</span>
        </div>

        {/* XP inside the current level, so the number never outgrows the badge. */}
        <button
          type="button"
          onClick={onOpenProgress}
          aria-label={
            learning
              ? `Cấp ${learning.level}, ${learning.xpIntoLevel} trên ${learning.xpPerLevel} XP. Mở thống kê`
              : 'Mở thống kê'
          }
          className="flex flex-col gap-1 px-2 md:px-3 py-1.5 rounded-2xl bg-clay-lilac dark:bg-blue-500/25 border-2 border-blue-300 dark:border-blue-500/50 text-blue-700 dark:text-blue-200 text-xs font-extrabold shadow-clay-sm hover:scale-105 transition-transform duration-200 ease-clay cursor-pointer"
        >
          <span className="flex items-center gap-1.5 tabular-nums whitespace-nowrap">
            <Zap className="w-4 h-4 text-blue-600 fill-blue-500" />
            {learning ? `${learning.xpIntoLevel}/${learning.xpPerLevel}` : '–'}
            <span className="hidden sm:inline">XP</span>
          </span>
          <span className="block h-1 w-full rounded-full bg-white/70 dark:bg-slate-900/60 overflow-hidden">
            <span
              className="block h-full rounded-full bg-blue-600 transition-all duration-500"
              style={{ width: `${levelPercent}%` }}
            />
          </span>
        </button>


        {xuBalance !== null && (
          <button
            type="button"
            onClick={onOpenWallet}
            aria-label={`${xuBalance} xu. Mở ví`}
            className="flex items-center gap-1.5 px-2 md:px-3 py-1.5 rounded-full bg-white dark:bg-slate-800 border-2 border-amber-300 dark:border-amber-500/50 text-amber-700 dark:text-amber-300 text-xs font-extrabold shadow-clay-sm hover:scale-105 transition-transform duration-200 ease-clay cursor-pointer tabular-nums"
          >
            <Coins className="w-4 h-4 text-amber-500" />
            {xuBalance}
          </button>
        )}

        <button
          onClick={onOpenSettings}
          className="p-2.5 rounded-full bg-white dark:bg-slate-800 border-2 border-blue-200 dark:border-slate-700 shadow-clay-sm hover:-translate-y-0.5 hover:shadow-clay transition-all duration-200 ease-clay text-slate-600 dark:text-slate-300 cursor-pointer active:scale-95 active:shadow-clay-inset"
          aria-label="Settings"
        >
          <Settings className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
};
