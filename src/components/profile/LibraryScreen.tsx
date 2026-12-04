'use client';

import React from 'react';
import { ArrowLeft } from 'lucide-react';
import { soundFX } from '@/lib/audio';
import { useT } from '@/i18n';

interface LibraryScreenProps {
  /** Back to the profile, where the library was opened from. */
  onBack: () => void;
  /** The word library itself, drawn by the page (it owns the state it edits). */
  children: React.ReactNode;
}

/** The word library as a screen of the profile tab, behind a back header. */
export const LibraryScreen: React.FC<LibraryScreenProps> = ({ onBack, children }) => {
  const t = useT();
  return (
  <div className="flex-1 min-h-0 flex flex-col animate-fadeIn">
    <div className="shrink-0 px-4 md:px-8 pt-4">
      <button
        type="button"
        onClick={() => {
          soundFX.playPop();
          onBack();
        }}
        className="flex items-center gap-2 text-lg font-extrabold text-slate-900 dark:text-slate-100"
      >
        <ArrowLeft className="w-5 h-5" />
        {t.library.screenTitle}
      </button>
    </div>
    <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-4 md:px-8 py-4 pb-28 lg:pb-8">
      <div className="mx-auto w-full max-w-2xl">{children}</div>
    </div>
  </div>
  );
};
