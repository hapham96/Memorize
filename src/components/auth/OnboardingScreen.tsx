'use client';

import React from 'react';
import { ArrowRight } from 'lucide-react';
import { Mascot } from '@/components/mascot/Mascot';
import { SITE_NAME } from '@/lib/site';
import { Locale, useT } from '@/i18n';
import { LanguageSwitch } from '@/components/common/LanguageSwitch';
import { InAppBrowserBar } from './InAppBrowserBar';

interface OnboardingScreenProps {
  /** Both exits lead to the auth screen — the app cannot be used signed out. */
  onGetStarted: () => void;
  onSignIn: () => void;
  /** The UI language, pickable here before the learner reaches Settings. */
  language: Locale;
  onChangeLanguage: (language: Locale) => void;
}

/** The one screen before sign-up: what the app does, and the two ways in. */
export const OnboardingScreen: React.FC<OnboardingScreenProps> = ({
  onGetStarted,
  onSignIn,
  language,
  onChangeLanguage,
}) => {
  const t = useT();
  return (
  <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain flex flex-col justify-between p-6 bg-blue-50 dark:bg-slate-900">
    <div>
    <div className="flex items-center gap-2.5 pt-2">
      <Mascot mood="icon" size="sm" interactive={false} />
      <span className="font-extrabold text-lg text-slate-900 dark:text-slate-100 tracking-tight font-display">
        {SITE_NAME}
      </span>
      <LanguageSwitch value={language} onChange={onChangeLanguage} size="compact" className="ml-auto" />
    </div>
    <InAppBrowserBar />
    </div>

    <div className="my-auto py-8 flex flex-col items-center text-center">
      {/* Memori stands free on a soft glow with a contact shadow, rather than
          boxed in a card — it should read as a character, not a sticker. */}
      <div className="relative mb-6 flex items-end justify-center w-60 h-60">
        <div className="absolute inset-4 rounded-full bg-gradient-to-b from-blue-200/70 to-transparent dark:from-blue-500/15" />
        <div className="absolute bottom-3 w-32 h-4 rounded-[50%] bg-slate-900/10 dark:bg-black/40 blur-[3px]" />
        <Mascot mood="wave" size={208} className="relative" />
      </div>

      <h1 className="text-2xl font-extrabold text-slate-900 dark:text-slate-100 mb-3 px-4">
        {t.onboarding.intro.title}
      </h1>
      <p className="text-sm text-slate-600 dark:text-slate-300 max-w-xs mx-auto leading-relaxed">
        {t.onboarding.intro.body}
      </p>
    </div>

    <div className="space-y-3 pb-4 w-full max-w-sm mx-auto">
      <button
        type="button"
        onClick={onGetStarted}
        className="w-full py-4 rounded-button bg-blue-600 hover:bg-blue-700 border-clay border-blue-400 active:scale-[0.97] text-white font-semibold text-base shadow-clay flex items-center justify-center gap-2 transition-all"
      >
        <span>{t.onboarding.intro.getStarted}</span>
        <ArrowRight className="w-5 h-5" />
      </button>
      <button
        type="button"
        onClick={onSignIn}
        className="w-full py-3 rounded-button bg-slate-200 dark:bg-slate-800 hover:bg-slate-300/60 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-medium text-sm transition-all"
      >
        {t.onboarding.intro.haveAccount}
      </button>
    </div>
  </div>
  );
};
