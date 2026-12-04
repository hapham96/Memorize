'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { TrendingUp } from 'lucide-react';
import { UserWordListItem, VocabularySet, Word } from '@/types';
import { getUserWordLibrary, readCachedUserWordLibrary } from '@/lib/api/word-client';
import { GrowthPoint, buildGrowthSeries, recordGrowthSnapshot } from '@/lib/growth';
import { GrowthSnapshots, loadGrowthSnapshots } from '@/lib/storage';
import { formatDay } from '@/lib/activity';
import { useLocale, useT } from '@/i18n';

type SeriesKey = 'added' | 'learned' | 'mastered' | 'due';

/**
 * Categorical slots 1–4 of the reference palette, in fixed order, light and
 * dark steps (validated against white and slate-800). Three sit under 3:1 on
 * white, which is why the legend carries the values and the lines end in labels.
 * Labels come from `stats.growth.series`, keyed the same way.
 */
const SERIES_COLORS: { key: SeriesKey; color: string }[] = [
  { key: 'added', color: 'text-[#257de0] dark:text-[#338ced]' },
  { key: 'learned', color: 'text-[#f47230] dark:text-[#e76624]' },
  { key: 'mastered', color: 'text-[#00b894] dark:text-[#00a888]' },
  { key: 'due', color: 'text-[#f2a600] dark:text-[#d28e05]' },
];

const RANGES = [7, 30, 90] as const;

const HEIGHT = 200;
const PAD = { top: 12, right: 34, bottom: 22, left: 30 };
/** Below this, two end labels are nudged apart. */
const LABEL_GAP = 12;

/** A round axis top with about four steps under it. */
function niceMax(value: number): { max: number; step: number } {
  if (value <= 4) return { max: 4, step: 1 };
  const rough = value / 4;
  const magnitude = 10 ** Math.floor(Math.log10(rough));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * magnitude).find((s) => s >= rough) ?? rough;
  return { max: Math.ceil(value / step) * step, step };
}

interface GrowthChartProps {
  /** Local words, to fill rows the cached library lacks; its length signals an add. */
  allWords: Word[];
  vocabularySets: VocabularySet[];
}

export const GrowthChart: React.FC<GrowthChartProps> = ({ allWords, vocabularySets }) => {
  const t = useT();
  const locale = useLocale();
  const series = SERIES_COLORS.map((s) => ({ ...s, label: t.stats.growth.series[s.key] }));
  const [items, setItems] = useState<UserWordListItem[] | null>(null);
  const [snapshots, setSnapshots] = useState<GrowthSnapshots>({});
  const [range, setRange] = useState<(typeof RANGES)[number]>(30);
  const [hover, setHover] = useState<number | null>(null);
  const [width, setWidth] = useState(0);
  const boxRef = useRef<HTMLDivElement>(null);
  const localRef = useRef({ allWords, vocabularySets });
  localRef.current = { allWords, vocabularySets };

  // The cached library answers at once; a miss pages `GET /words` once.
  useEffect(() => {
    let isStale = false;
    const apply = (rows: UserWordListItem[]) => {
      if (isStale) return;
      setItems(rows);
      setSnapshots(recordGrowthSnapshot(rows));
    };
    const cached = readCachedUserWordLibrary();
    if (cached) {
      apply(cached.items);
    } else {
      setSnapshots(loadGrowthSnapshots());
      getUserWordLibrary({
        fallbacks: localRef.current.allWords,
        vocabularySets: localRef.current.vocabularySets,
      })
        .then((library) => apply(library.items))
        .catch((err) => {
          console.warn('Could not load the library for the growth chart:', err);
          if (!isStale) setItems([]);
        });
    }
    return () => {
      isStale = true;
    };
  }, [allWords.length]);

  // Drawn in real pixels, so text and strokes never scale with the card.
  useEffect(() => {
    const box = boxRef.current;
    if (!box) return;
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    observer.observe(box);
    return () => observer.disconnect();
  }, []);

  const points = useMemo(
    () => (items ? buildGrowthSeries(items, snapshots, range) : []),
    [items, snapshots, range],
  );
  const latest = points[points.length - 1];
  const hasGaps = points.some((p) => p.mastered === null);

  const innerW = Math.max(0, width - PAD.left - PAD.right);
  const innerH = HEIGHT - PAD.top - PAD.bottom;
  const peak = Math.max(
    0,
    ...points.flatMap((p) => [p.added, p.learned, p.mastered ?? 0, p.due ?? 0]),
  );
  const { max, step } = niceMax(peak);
  const x = (i: number) => PAD.left + (points.length > 1 ? (i / (points.length - 1)) * innerW : innerW);
  const y = (v: number) => PAD.top + innerH - (v / max) * innerH;

  /** A line through the days that have a value, broken where one is missing. */
  const pathFor = (key: SeriesKey) => {
    let d = '';
    let isDrawing = false;
    points.forEach((p, i) => {
      const value = p[key];
      if (value === null) {
        isDrawing = false;
        return;
      }
      d += `${isDrawing ? 'L' : 'M'}${x(i).toFixed(1)},${y(value).toFixed(1)}`;
      isDrawing = true;
    });
    return d;
  };

  /** A day with a value but no neighbour to join gets a dot, or it would not show. */
  const loneDots = (key: SeriesKey) =>
    points
      .map((p, i) => ({ i, value: p[key] }))
      .filter(
        ({ i, value }) =>
          value !== null && points[i - 1]?.[key] == null && points[i + 1]?.[key] == null,
      );

  // End labels: today's values, nudged apart so none overlap.
  const endLabels = latest
    ? series.map((s) => ({ ...s, value: latest[s.key] ?? 0, y: y(latest[s.key] ?? 0) })).sort(
        (a, b) => a.y - b.y,
      )
    : [];
  for (let i = 1; i < endLabels.length; i += 1) {
    if (endLabels[i].y - endLabels[i - 1].y < LABEL_GAP) {
      endLabels[i].y = endLabels[i - 1].y + LABEL_GAP;
    }
  }

  const ticks = Array.from({ length: Math.round(max / step) + 1 }, (_, i) => i * step);
  const xLabelIdx = points.length
    ? Array.from(new Set([0, Math.round((points.length - 1) / 3), Math.round(((points.length - 1) * 2) / 3), points.length - 1]))
    : [];

  /** The nearest day to the pointer. */
  const pickDay = (clientX: number) => {
    const box = boxRef.current;
    if (!box || points.length === 0) return;
    const left = box.getBoundingClientRect().left;
    const ratio = (clientX - left - PAD.left) / Math.max(1, innerW);
    setHover(Math.min(points.length - 1, Math.max(0, Math.round(ratio * (points.length - 1)))));
  };

  const hovered: GrowthPoint | undefined = hover !== null ? points[hover] : undefined;
  const tooltipLeft = hover !== null ? Math.min(Math.max(x(hover) - 70, 0), Math.max(0, width - 140)) : 0;

  return (
    <section className="bg-white dark:bg-slate-800 p-4 rounded-card border-clay border-blue-200 dark:border-slate-700 shadow-clay-sm">
      <div className="flex items-center justify-between gap-3 mb-3">
        <h3 className="text-sm font-extrabold text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
          <TrendingUp className="w-4 h-4 text-blue-500" />
          {t.stats.growth.title}
        </h3>
        <div role="radiogroup" aria-label={t.stats.growth.rangeLabel} className="flex rounded-full bg-slate-100 dark:bg-slate-900 p-0.5">
          {RANGES.map((days) => (
            <button
              key={days}
              type="button"
              role="radio"
              aria-checked={range === days}
              onClick={() => {
                setRange(days);
                setHover(null);
              }}
              className={`px-2.5 py-1 rounded-full text-[10px] font-bold transition-all ${
                range === days
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 shadow-sm'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              {t.stats.days(days)}
            </button>
          ))}
        </div>
      </div>

      {/* Legend, with today's value: identity never rests on colour alone. */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-3">
        {series.map((s) => (
          <div key={s.key} className="rounded-xl bg-slate-50 dark:bg-slate-900/60 px-2.5 py-1.5">
            <span className="flex items-center gap-1.5 text-[10px] font-bold text-slate-500 dark:text-slate-400">
              <span aria-hidden className={`w-2.5 h-0.5 rounded-full bg-current ${s.color}`} />
              {s.label}
            </span>
            <span className="block text-lg font-black text-slate-900 dark:text-slate-100 tabular-nums">
              {latest ? latest[s.key] ?? '–' : '–'}
            </span>
          </div>
        ))}
      </div>

      <div
        ref={boxRef}
        className="relative select-none touch-pan-y"
        style={{ height: HEIGHT }}
        onPointerMove={(e) => pickDay(e.clientX)}
        onPointerDown={(e) => pickDay(e.clientX)}
        onPointerLeave={() => setHover(null)}
      >
        {items === null ? (
          <div className="h-full flex items-center justify-center text-[11px] text-slate-400">{t.stats.loading}</div>
        ) : (
          width > 0 && (
            <svg width={width} height={HEIGHT} aria-hidden="true" className="overflow-visible">
              {/* Recessive grid and y-axis values. */}
              {ticks.map((t) => (
                <g key={t}>
                  <line
                    x1={PAD.left}
                    x2={PAD.left + innerW}
                    y1={y(t)}
                    y2={y(t)}
                    className="stroke-slate-200 dark:stroke-slate-700"
                    strokeWidth={1}
                  />
                  <text
                    x={PAD.left - 6}
                    y={y(t)}
                    textAnchor="end"
                    dominantBaseline="middle"
                    className="fill-slate-400 text-[9px]"
                  >
                    {t}
                  </text>
                </g>
              ))}
              {xLabelIdx.map((i) => (
                <text
                  key={i}
                  x={x(i)}
                  y={HEIGHT - 6}
                  textAnchor={i === 0 ? 'start' : i === points.length - 1 ? 'end' : 'middle'}
                  className="fill-slate-400 text-[9px]"
                >
                  {formatDay(points[i].date, locale)}
                </text>
              ))}

              {series.map((s) => (
                <g key={s.key} className={s.color}>
                  <path
                    d={pathFor(s.key)}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2}
                    strokeLinejoin="round"
                    strokeLinecap="round"
                  />
                  {loneDots(s.key).map(({ i, value }) => (
                    <circle key={i} cx={x(i)} cy={y(value as number)} r={3} fill="currentColor" />
                  ))}
                </g>
              ))}

              {/* Today's values at the line ends, in text ink beside a colour tick. */}
              {endLabels.map((label) => (
                <g key={label.key}>
                  <line
                    x1={PAD.left + innerW + 4}
                    x2={PAD.left + innerW + 9}
                    y1={label.y}
                    y2={label.y}
                    stroke="currentColor"
                    strokeWidth={2}
                    className={label.color}
                  />
                  <text
                    x={PAD.left + innerW + 12}
                    y={label.y}
                    dominantBaseline="middle"
                    className="fill-slate-600 dark:fill-slate-300 text-[9px] font-bold"
                  >
                    {label.value}
                  </text>
                </g>
              ))}

              {/* Crosshair and markers on the picked day. */}
              {hovered && hover !== null && (
                <g>
                  <line
                    x1={x(hover)}
                    x2={x(hover)}
                    y1={PAD.top}
                    y2={PAD.top + innerH}
                    className="stroke-slate-400 dark:stroke-slate-500"
                    strokeWidth={1}
                    strokeDasharray="3 3"
                  />
                  {series.map((s) => {
                    const value = hovered[s.key];
                    return value === null ? null : (
                      <circle
                        key={s.key}
                        cx={x(hover)}
                        cy={y(value)}
                        r={4}
                        fill="currentColor"
                        strokeWidth={2}
                        className={`${s.color} stroke-white dark:stroke-slate-800`}
                      />
                    );
                  })}
                </g>
              )}
            </svg>
          )
        )}

        {hovered && (
          <div
            className="pointer-events-none absolute top-0 w-[140px] rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-lg p-2 text-[10px]"
            style={{ left: tooltipLeft }}
          >
            <p className="font-bold text-slate-900 dark:text-slate-100 mb-1">{formatDay(hovered.date, locale)}</p>
            {series.map((s) => (
              <p key={s.key} className="flex items-center justify-between gap-2 text-slate-600 dark:text-slate-300">
                <span className="flex items-center gap-1.5">
                  <span aria-hidden className={`w-2 h-2 rounded-full bg-current ${s.color}`} />
                  {s.label}
                </span>
                <span className="font-bold tabular-nums">{hovered[s.key] ?? '—'}</span>
              </p>
            ))}
          </div>
        )}
      </div>

      {hasGaps && (
        <p className="mt-2 text-[10px] text-slate-400 leading-snug">
          {t.stats.growth.gapsNote}
        </p>
      )}

      {/* The same numbers as a table, for screen readers. */}
      <table className="sr-only">
        <caption>{t.stats.growth.tableCaption(range)}</caption>
        <thead>
          <tr>
            <th scope="col">{t.stats.growth.dayColumn}</th>
            {series.map((s) => (
              <th key={s.key} scope="col">
                {s.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {points.map((p) => (
            <tr key={p.date}>
              <th scope="row">{formatDay(p.date, locale)}</th>
              {series.map((s) => (
                <td key={s.key}>{p[s.key] ?? t.stats.growth.notRecorded}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
};
