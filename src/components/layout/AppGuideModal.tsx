'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  BarChart3,
  Bell,
  BookOpen,
  Brain,
  FileSpreadsheet,
  Flame,
  Gamepad2,
  Link2,
  Headphones,
  Layers,
  ListChecks,
  Plus,
  Rocket,
  Search,
  Sparkles,
  User,
  X,
  Zap,
  BookText,
} from 'lucide-react';
import { FLASHCARD_RATINGS } from '@/components/quiz/FlashcardQuiz';
import { ModalPortal } from '@/components/layout/ModalPortal';
import { Messages, useT } from '@/i18n';

interface AppGuideModalProps {
  onClose: () => void;
  /** The last slide's main action — the guide ends where a new account has to start. */
  onAddFirstWord: () => void;
  /** Memory chain, Diglot Weave and Battle; a new account has not got them yet. */
  showExtras: boolean;
}

const SWIPE_THRESHOLD_PX = 40;

const slideMotion = {
  enter: (direction: number) => ({ x: direction >= 0 ? 48 : -48, opacity: 0 }),
  center: { x: 0, opacity: 1 },
  exit: (direction: number) => ({ x: direction >= 0 ? -48 : 48, opacity: 0 }),
};

/** A titled icon row, the building block most slides are made of. */
const GuideRow: React.FC<{
  icon: React.ElementType;
  tone: string;
  title: string;
  children: React.ReactNode;
}> = ({ icon: Icon, tone, title, children }) => (
  <div className="flex items-start gap-3 p-3 rounded-2xl bg-slate-50 dark:bg-slate-900 border-2 border-blue-100 dark:border-slate-700">
    <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ${tone}`}>
      <Icon className="w-[18px] h-[18px]" />
    </div>
    <div className="min-w-0">
      <p className="text-sm font-extrabold text-slate-900 dark:text-slate-100">{title}</p>
      <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed mt-0.5">
        {children}
      </p>
    </div>
  </div>
);

/** The core loop: what a word goes through from the day it is added. */
const FLOW_STEPS = [
  { icon: Plus, key: 'add', tone: 'bg-blue-600 text-white' },
  { icon: BookOpen, key: 'practice', tone: 'bg-amber-500 text-white' },
  { icon: Brain, key: 'review', tone: 'bg-emerald-500 text-white' },
  { icon: Bell, key: 'remind', tone: 'bg-rose-500 text-white' },
] as const;

/** The four statuses a word shows in the library, in the order it earns them. */
const STATE_STEPS = [
  { key: 'new', tone: 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-600' },
  { key: 'learning', tone: 'bg-amber-100 dark:bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-500/30' },
  { key: 'review', tone: 'bg-blue-100 dark:bg-blue-500/15 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-500/30' },
  { key: 'mastered', tone: 'bg-emerald-100 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-500/30' },
] as const;

interface GuideSlide {
  icon: React.ElementType;
  title: string;
  subtitle: string;
  body: React.ReactNode;
}

/** The slides in the active language; built per render so a language switch applies at once. */
const buildSlides = (t: Messages['guide'], showExtras: boolean): GuideSlide[] => [
  {
    icon: Sparkles,
    title: t.welcome.title,
    subtitle: t.welcome.subtitle,
    body: (
      <div className="space-y-4">
        <div className="grid grid-cols-4 gap-2">
          {FLOW_STEPS.map((step, idx) => {
            const Icon = step.icon;
            return (
              <div key={step.key} className="flex flex-col items-center text-center gap-1.5">
                <div className={`w-11 h-11 rounded-2xl flex items-center justify-center shadow-clay-sm ${step.tone}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <span className="text-[10px] font-extrabold text-slate-400">{idx + 1}</span>
                <span className="text-[11px] font-bold text-slate-700 dark:text-slate-200 leading-tight">
                  {t.flow[step.key]}
                </span>
              </div>
            );
          })}
        </div>
        <p className="text-xs text-center text-slate-500 dark:text-slate-400 leading-relaxed px-2">
          {t.welcome.noteBefore}
          <b className="text-slate-700 dark:text-slate-200">{t.welcome.noteBold}</b>
          {t.welcome.noteAfter}
        </p>
      </div>
    ),
  },
  {
    icon: Plus,
    title: t.add.title,
    subtitle: t.add.subtitle,
    body: (
      <div className="space-y-2.5">
        <GuideRow icon={Search} tone="bg-blue-100 dark:bg-blue-500/15 text-blue-600 dark:text-blue-300" title={t.add.lookupTitle}>
          {t.add.lookupBody}
        </GuideRow>
        <GuideRow icon={FileSpreadsheet} tone="bg-emerald-100 dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-300" title={t.add.excelTitle}>
          {t.add.excelBody}
        </GuideRow>
        <GuideRow icon={Zap} tone="bg-amber-100 dark:bg-amber-500/15 text-amber-600 dark:text-amber-300" title={t.add.xpTitle}>
          {t.add.xpBody}
        </GuideRow>
      </div>
    ),
  },
  {
    icon: BookOpen,
    title: t.practice.title,
    subtitle: t.practice.subtitle,
    body: (
      <div className="space-y-2.5">
        <GuideRow icon={Layers} tone="bg-blue-100 dark:bg-blue-500/15 text-blue-600 dark:text-blue-300" title={t.practice.flashcardTitle}>
          {t.practice.flashcardBody}
        </GuideRow>
        <GuideRow icon={ListChecks} tone="bg-purple-100 dark:bg-purple-500/15 text-purple-600 dark:text-purple-300" title={t.practice.quizTitle}>
          {t.practice.quizBody}
        </GuideRow>
        <GuideRow icon={Headphones} tone="bg-rose-100 dark:bg-rose-500/15 text-rose-600 dark:text-rose-300" title={t.practice.listenTitle}>
          {t.practice.listenBody}
        </GuideRow>
        {showExtras && (
          <>
            <GuideRow icon={Link2} tone="bg-purple-100 dark:bg-purple-500/15 text-purple-600 dark:text-purple-300" title={t.practice.chainTitle}>
              {t.practice.chainBody}
            </GuideRow>
            <GuideRow icon={BookText} tone="bg-amber-100 dark:bg-amber-500/15 text-amber-600 dark:text-amber-300" title={t.practice.storyTitle}>
              {t.practice.storyBody}
            </GuideRow>
            <GuideRow icon={Gamepad2} tone="bg-amber-100 dark:bg-amber-500/15 text-amber-600 dark:text-amber-300" title={t.practice.battleTitle}>
              {t.practice.battleBody}
            </GuideRow>
          </>
        )}
      </div>
    ),
  },
  {
    icon: Brain,
    title: t.srs.title,
    subtitle: t.srs.subtitle,
    body: (
      <div className="space-y-3.5">
        <div className="space-y-1.5">
          <p className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
            {t.srs.rateHeading}
          </p>
          <div className="grid grid-cols-3 gap-1">
            {FLASHCARD_RATINGS.map(({ quality, label, className }) => (
              <div key={quality} className={`rounded-xl py-2 text-center text-xs font-extrabold border ${className}`}>
                {label}
              </div>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-1.5 text-[10.5px] font-semibold leading-snug">
            <div className="rounded-xl px-2.5 py-1.5 bg-red-50 dark:bg-red-500/10 text-red-600 dark:text-red-300">
              {t.srs.forgot}
            </div>
            <div className="rounded-xl px-2.5 py-1.5 bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-300">
              {t.srs.remembered}
            </div>
          </div>
        </div>

        <div className="space-y-1.5">
          <p className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
            {t.srs.scheduleHeading}
          </p>
          <div className="flex items-center justify-between gap-1 px-1">
            {t.srs.gaps.map((gap, idx, arr) => (
              <React.Fragment key={gap}>
                <span className="text-[11px] font-extrabold text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-500/10 rounded-full px-2 py-0.5 whitespace-nowrap">
                  {gap}
                </span>
                {idx < arr.length - 1 && <ArrowRight className="w-3 h-3 text-slate-400 flex-shrink-0" />}
              </React.Fragment>
            ))}
          </div>
          <p className="text-[10.5px] text-slate-500 dark:text-slate-400 leading-relaxed px-1">
            {t.srs.scheduleNote}
          </p>
        </div>

        <div className="space-y-1.5">
          <p className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
            {t.srs.statesHeading}
          </p>
          <div className="flex items-center justify-between gap-1">
            {STATE_STEPS.map((s, idx) => (
              <React.Fragment key={s.key}>
                <span className={`text-[10.5px] font-extrabold px-2 py-0.5 rounded-full border-2 whitespace-nowrap ${s.tone}`}>
                  {t.states[s.key]}
                </span>
                {idx < STATE_STEPS.length - 1 && <ArrowRight className="w-3 h-3 text-slate-400 flex-shrink-0" />}
              </React.Fragment>
            ))}
          </div>
          <p className="text-[10.5px] text-slate-500 dark:text-slate-400 leading-relaxed px-1">
            {t.srs.masteredBefore}
            <b>{t.srs.masteredBold}</b>
            {t.srs.masteredAfter}
          </p>
        </div>
      </div>
    ),
  },
  {
    icon: Bell,
    title: t.reminders.title,
    subtitle: t.reminders.subtitle,
    body: (
      <div className="space-y-2.5">
        <GuideRow icon={Bell} tone="bg-rose-100 dark:bg-rose-500/15 text-rose-600 dark:text-rose-300" title={t.reminders.notifyTitle}>
          {t.reminders.notifyBody}
        </GuideRow>
        <GuideRow icon={Flame} tone="bg-orange-100 dark:bg-orange-500/15 text-orange-600 dark:text-orange-300" title={t.reminders.streakTitle}>
          {t.reminders.streakBody}
        </GuideRow>
        <GuideRow icon={BarChart3} tone="bg-blue-100 dark:bg-blue-500/15 text-blue-600 dark:text-blue-300" title={t.reminders.statsTitle}>
          {t.reminders.statsBody}
        </GuideRow>
        <GuideRow icon={User} tone="bg-emerald-100 dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-300" title={t.reminders.libraryTitle}>
          {t.reminders.libraryBody}
        </GuideRow>
      </div>
    ),
  },
  {
    icon: Rocket,
    title: t.ready.title,
    subtitle: t.ready.subtitle,
    body: (
      <div className="space-y-2.5">
        <div className="rounded-2xl p-4 bg-blue-50 dark:bg-blue-950/40 border-2 border-blue-200 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-300 leading-relaxed space-y-1.5">
          <p>
            {t.ready.tip1Before}
            <b>{t.ready.tip1Bold}</b>
            {t.ready.tip1After}
          </p>
          <p>
            {t.ready.tip2Before}
            <b>{t.ready.tip2Bold}</b>
            {t.ready.tip2After}
          </p>
          <p>
            {t.ready.tip3Before}
            <b>{t.ready.tip3Bold}</b>
            {t.ready.tip3After}
          </p>
        </div>
      </div>
    ),
  },
];

/**
 * The in-app tour shown once after sign-up, and again on demand from settings.
 * It explains the core loop — add, practise, review on schedule, get reminded —
 * and, at length, how the SRS rating decides when a word comes back.
 *
 * Steps by the arrows, ←/→, a swipe or the dots; Esc and the X close it.
 */
export const AppGuideModal: React.FC<AppGuideModalProps> = ({ onClose, onAddFirstWord, showExtras }) => {
  const t = useT();
  const slides = useMemo(() => buildSlides(t.guide, showExtras), [t.guide, showExtras]);
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const touchStartX = useRef<number | null>(null);

  const isLast = index === slides.length - 1;
  const slide = slides[index];
  const Icon = slide.icon;

  const goTo = useCallback(
    (next: number) => {
      const clamped = Math.max(0, Math.min(slides.length - 1, next));
      if (clamped === index) return;
      setDirection(clamped > index ? 1 : -1);
      setIndex(clamped);
    },
    [index, slides.length]
  );

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') goTo(index + 1);
      else if (e.key === 'ArrowLeft') goTo(index - 1);
      else if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [goTo, index, onClose]);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const deltaX = e.changedTouches[0].clientX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(deltaX) < SWIPE_THRESHOLD_PX) return;
    goTo(deltaX < 0 ? index + 1 : index - 1);
  };

  return (
    <ModalPortal>
      <div className="fixed inset-0 z-50 bg-slate-950/35 backdrop-blur-md flex items-center justify-center p-4">
        <div
          role="dialog"
          aria-modal="true"
          aria-label={t.guide.dialogLabel}
          className="w-full max-w-md sm:max-w-lg bg-white dark:bg-slate-800 rounded-[32px] shadow-clay-xl border-clay border-blue-200 dark:border-slate-700 animate-scaleUp max-h-[90dvh] flex flex-col overflow-hidden"
        >
          {/* Header: progress + close */}
          <div className="flex items-center justify-between px-6 pt-5 md:px-8">
            <span className="text-[11px] font-extrabold text-slate-400 uppercase tracking-wider">
              {t.guide.progress(index + 1, slides.length)}
            </span>
            <button
              onClick={onClose}
              aria-label={t.guide.close}
              className="p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-500"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Slide */}
          <div
            className="flex-1 min-h-0 overflow-y-auto overscroll-contain overflow-x-hidden px-6 pb-2 pt-3 md:px-8"
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
          >
            <AnimatePresence mode="wait" custom={direction} initial={false}>
              <motion.div
                key={index}
                custom={direction}
                variants={slideMotion}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.18, ease: 'easeOut' }}
                className="space-y-4"
              >
                <div className="text-center space-y-2">
                  <div className="w-14 h-14 mx-auto rounded-2xl bg-blue-600 border-clay border-blue-400 flex items-center justify-center text-white shadow-clay-glow">
                    <Icon className="w-7 h-7" />
                  </div>
                  <h3 className="text-xl font-extrabold text-slate-900 dark:text-slate-100">
                    {slide.title}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                    {slide.subtitle}
                  </p>
                </div>
                {slide.body}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Footer: dots + navigation */}
          <div className="px-6 pb-6 pt-3 md:px-8 space-y-3 border-t-2 border-blue-50 dark:border-slate-700/60">
            <div className="flex justify-center gap-2">
              {slides.map((s, idx) => (
                <button
                  key={idx}
                  onClick={() => goTo(idx)}
                  aria-label={t.guide.page(idx + 1)}
                  className={`h-2 rounded-full transition-all duration-300 ${
                    idx === index ? 'w-8 bg-blue-600 dark:bg-blue-400' : 'w-2 bg-slate-300 dark:bg-slate-700'
                  }`}
                />
              ))}
            </div>

            {isLast ? (
              <div className="space-y-2">
                <button
                  onClick={onAddFirstWord}
                  className="w-full py-3.5 rounded-button bg-blue-600 hover:bg-blue-700 border-clay border-blue-400 active:shadow-clay-inset active:scale-[0.97] text-white font-semibold text-sm shadow-clay flex items-center justify-center gap-2 transition-all"
                >
                  <Plus className="w-4 h-4" />
                  <span>{t.guide.addFirstWord}</span>
                </button>
                <button
                  onClick={onClose}
                  className="w-full py-2 text-xs font-semibold text-slate-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                >
                  {t.guide.later}
                </button>
              </div>
            ) : (
              <div className="flex gap-2">
                {index > 0 ? (
                  <button
                    onClick={() => goTo(index - 1)}
                    aria-label={t.guide.previous}
                    className="px-4 py-3.5 rounded-button bg-slate-100 dark:bg-slate-900 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border-2 border-blue-100 dark:border-slate-700 transition-all"
                  >
                    <ArrowLeft className="w-4 h-4" />
                  </button>
                ) : (
                  <button
                    onClick={onClose}
                    className="px-4 py-3.5 rounded-button text-xs font-semibold text-slate-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                  >
                    {t.guide.skip}
                  </button>
                )}
                <button
                  onClick={() => goTo(index + 1)}
                  className="flex-1 py-3.5 rounded-button bg-blue-600 hover:bg-blue-700 border-clay border-blue-400 active:shadow-clay-inset active:scale-[0.97] text-white font-semibold text-sm shadow-clay flex items-center justify-center gap-2 transition-all"
                >
                  <span>{t.guide.next}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </ModalPortal>
  );
};
