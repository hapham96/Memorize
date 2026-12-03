'use client';

import React, { useState } from 'react';
import { CalendarDays } from 'lucide-react';
import { ActivityDay } from '@/types';
import { formatDay, totalReviewsIn, WEEKDAY_LABELS, weekdayColumn } from '@/lib/activity';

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

/** The weekday in full, for the picked day's line. */
const WEEKDAY_NAMES = ['Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7', 'Chủ nhật'];

/**
 * Four weeks in small fixed cells, with the picked day spelled out beside them
 * rather than under them, so the card stays about half as tall as a full-width
 * grid. Each count is every graded card that day, new words and reviews alike.
 */
export const ActivityHeatmap: React.FC<ActivityHeatmapProps> = ({ activity }) => {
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
          Chuyên cần 28 ngày
        </h3>
        <p className="text-[11px] text-slate-400 font-medium">
          {activity ? `${activeDays} ngày · ${totalReviewsIn(days)} lượt` : 'Đang tải…'}
        </p>
      </div>

      <div className="flex items-stretch gap-3 sm:gap-4">
        <div className="shrink-0">
          <div className="grid grid-cols-7 gap-1 mb-1">
            {WEEKDAY_LABELS.map((label) => (
              <span key={label} className="w-5 sm:w-6 text-center text-[9px] font-bold text-slate-400">
                {label}
              </span>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-1">
            {Array.from({ length: leading }, (_, i) => (
              <span key={`blank-${i}`} aria-hidden="true" className="w-5 h-5 sm:w-6 sm:h-6" />
            ))}
            {days.map((day) => (
              <button
                key={day.date}
                type="button"
                onClick={() => setSelected(day.date)}
                aria-label={`${formatDay(day.date)}: ${day.count} lượt học và ôn`}
                aria-pressed={picked?.date === day.date}
                title={`${formatDay(day.date)}: ${day.count} lượt học và ôn`}
                className={`w-5 h-5 sm:w-6 sm:h-6 rounded-[5px] cursor-pointer transition-transform duration-200 ease-clay hover:scale-110 ${shadeOf(day.count)} ${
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
          <div aria-live="polite" className="rounded-2xl bg-slate-50 dark:bg-slate-900/60 p-3">
            {picked ? (
              <>
                <p className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
                  {picked === today ? 'Hôm nay' : WEEKDAY_NAMES[weekdayColumn(picked.date)]},{' '}
                  {formatDay(picked.date)}
                </p>
                <p className="text-2xl font-black text-slate-900 dark:text-slate-100 tabular-nums">
                  {picked.count}
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug">
                  {picked.count > 0
                    ? 'lượt học và ôn'
                    : picked === today
                      ? 'Chưa học hôm nay, làm một bài nhé!'
                      : 'Không học ngày này'}
                </p>
              </>
            ) : (
              <p className="text-[11px] text-slate-400">Chạm vào một ngày để xem chi tiết.</p>
            )}
          </div>
          <div
            className="flex items-center gap-1 text-[10px] font-semibold text-slate-400"
            aria-hidden="true"
          >
            <span>Ít</span>
            {SHADES.map((shade) => (
              <span key={shade} className={`w-2.5 h-2.5 rounded-sm ${shade}`} />
            ))}
            <span>Nhiều</span>
          </div>
        </div>
      </div>
    </section>
  );
};
