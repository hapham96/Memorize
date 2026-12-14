'use client';

import React, { useState } from 'react';
import { CalendarDays } from 'lucide-react';
import { ActivityDay } from '@/types';
import { formatDay, totalReviewsIn, weekdayColumn } from '@/lib/activity';
import { useLocale, useT } from '@/i18n';

/** Review counts at which a day steps up one shade. */
const LEVEL_THRESHOLDS = [1, 5, 10, 20];

const SHADES = [
  'bg-slate-200 dark:bg-slate-700',
  'bg-emerald-200 dark:bg-emerald-900',
  'bg-emerald-300 dark:bg-emerald-700',
  'bg-emerald-500 dark:bg-emerald-500',
  'bg-emerald-700 dark:bg-emerald-300',
];

function shadeOf(count: number): string {
  return SHADES[LEVEL_THRESHOLDS.filter((min) => count >= min).length];
}

interface ActivityHeatmapProps {
  /** Oldest first, one entry per day; null until the server answers. */
  activity: ActivityDay[] | null;
}

/**
 * Four weeks in small fixed cells, with the picked day spelled out beside them
 * rather than under them, so the card stays about half as tall as a full-width
 * grid. Each count is every graded card that day, new words and reviews alike.
 */
export const ActivityHeatmap: React.FC<ActivityHeatmapProps> = ({ activity }) => {
  const t = useT();
  const locale = useLocale();
  // A tap picks a day: hover tooltips never show on a phone.
  const [selected, setSelected] = useState<string | null>(null);

  const days = activity ?? [];
  const today = days[days.length - 1];
  const picked = days.find((d) => d.date === selected) ?? today;
  const activeDays = days.filter((d) => d.count > 0).length;
  // Blank cells so each column is one weekday.
  const leading = days.length ? weekdayColumn(days[0].date) : 0;

  return (
    <section className="bg-white dark:bg-slate-800 p-4 rounded-card border-clay border-blue-200 dark:border-slate-700 shadow-clay-sm">
      <div className="flex items-baseline justify-between gap-3 mb-3">
        <h3 className="text-sm font-extrabold text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
          <CalendarDays className="w-4 h-4 text-emerald-500" />
          {t.stats.heatmap.title}
        </h3>
        <p className="text-[11px] text-slate-400 font-medium">
          {activity ? t.stats.heatmap.summary(activeDays, totalReviewsIn(days)) : t.stats.loading}
        </p>
      </div>

      <div className="flex items-stretch gap-3 sm:gap-4 md:gap-6">
        <div className="shrink-0">
          <div className="grid grid-cols-7 gap-1 md:gap-1.5 mb-1">
            {t.stats.heatmap.weekdaysShort.map((label, i) => (
              <span key={i} className="w-5 sm:w-6 md:w-8 text-center text-[9px] font-bold text-slate-400">
                {label}
              </span>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-1 md:gap-1.5">
            {Array.from({ length: leading }, (_, i) => (
              <span key={`blank-${i}`} aria-hidden="true" className="w-5 h-5 sm:w-6 sm:h-6 md:w-8 md:h-8" />
            ))}
            {days.map((day) => (
              <button
                key={day.date}
                type="button"
                onClick={() => setSelected(day.date)}
                aria-label={t.stats.heatmap.dayCount(formatDay(day.date, locale), day.count)}
                aria-pressed={picked?.date === day.date}
                title={t.stats.heatmap.dayCount(formatDay(day.date, locale), day.count)}
                className={`w-5 h-5 sm:w-6 sm:h-6 md:w-8 md:h-8 rounded-[5px] md:rounded-md cursor-pointer transition-transform duration-200 ease-clay hover:scale-110 ${shadeOf(day.count)} ${
                  picked?.date === day.date
                    ? 'ring-2 ring-offset-1 ring-blue-600 ring-offset-white dark:ring-blue-300 dark:ring-offset-slate-800'
                    : ''
                }`}
              />
            ))}
          </div>
        </div>

        {/* The picked day, today until another is tapped. */}
        <div className="min-w-0 flex-1 flex flex-col justify-between gap-2">
          <div
            aria-live="polite"
            className="flex-1 flex flex-col justify-center rounded-2xl border-clay border-blue-100 dark:border-slate-700 bg-blue-50 dark:bg-slate-900/60 p-3 md:p-4"
          >
            {picked ? (
              <>
                <p className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
                  {picked === today ? t.stats.heatmap.today : t.stats.heatmap.weekdays[weekdayColumn(picked.date)]},{' '}
                  {formatDay(picked.date, locale)}
                </p>
                <p className="text-2xl md:text-3xl font-black text-slate-900 dark:text-slate-100 tabular-nums">
                  {picked.count}
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug">
                  {picked.count > 0
                    ? t.stats.heatmap.countUnit
                    : picked === today
                      ? t.stats.heatmap.noneToday
                      : t.stats.heatmap.noneThatDay}
                </p>
              </>
            ) : (
              <p className="text-[11px] text-slate-400">{t.stats.heatmap.pickDay}</p>
            )}
          </div>
          <div
            className="flex items-center justify-end gap-1 text-[10px] font-semibold text-slate-400"
            aria-hidden="true"
          >
            <span>{t.stats.heatmap.less}</span>
            {SHADES.map((shade) => (
              <span key={shade} className={`w-2.5 h-2.5 rounded-sm ${shade}`} />
            ))}
            <span>{t.stats.heatmap.more}</span>
          </div>
        </div>
      </div>
    </section>
  );
};
