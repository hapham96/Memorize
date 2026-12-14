'use client';

import React from 'react';
import { Locale, LOCALES } from '@/i18n';

/** Each language is named in itself, so the switch reads the same in either UI. */
const NAMES: Record<Locale, string> = { vi: 'Tiếng Việt', en: 'English' };
const SHORT: Record<Locale, string> = { vi: 'VI', en: 'EN' };

interface LanguageSwitchProps {
  value: Locale;
  onChange: (locale: Locale) => void;
  /** `compact` shows VI / EN, for a corner of the sign-in screen. */
  size?: 'default' | 'compact';
  className?: string;
}

/** A two-way segmented control between the app's UI languages. */
export const LanguageSwitch: React.FC<LanguageSwitchProps> = ({
  value,
  onChange,
  size = 'default',
  className = '',
}) => (
  <div
    role="radiogroup"
    aria-label="Language / Ngôn ngữ"
    className={`inline-flex p-0.5 rounded-full bg-slate-100 dark:bg-slate-900 border-clay border-blue-200 dark:border-slate-700 ${className}`}
  >
    {LOCALES.map((locale) => {
      const active = locale === value;
      return (
        <button
          key={locale}
          type="button"
          role="radio"
          aria-checked={active}
          lang={locale}
          onClick={() => onChange(locale)}
          className={`rounded-full font-bold transition-colors ${
            size === 'compact' ? 'px-2.5 py-1 text-[11px]' : 'px-3.5 py-1.5 text-xs'
          } ${
            active
              ? 'bg-blue-600 text-white shadow-sm'
              : 'text-slate-600 dark:text-slate-300 hover:bg-slate-500/10'
          }`}
        >
          {size === 'compact' ? SHORT[locale] : NAMES[locale]}
        </button>
      );
    })}
  </div>
);
