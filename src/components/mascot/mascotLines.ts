import { useState } from 'react';
import { Messages, tNow, useT } from '@/i18n';

/**
 * Memori's speech-bubble lines live in the `mascot` messages, hand-written per
 * moment and per language. Each mount picks one at random so a screen the user
 * sees daily doesn't always say the same thing. `{n}` is replaced with the
 * count the caller passes.
 */
export type MascotMoment = keyof Messages['mascot']['lines'];

export function pickMascotLine(moment: MascotMoment, n?: number): string {
  const lines = tNow().mascot.lines[moment];
  const line = lines[Math.floor(Math.random() * lines.length)];
  return n === undefined ? line : line.replace('{n}', String(n));
}

/**
 * A line that stays put across re-renders and only re-rolls when the moment
 * changes — a bubble that changed text on every parent render would flicker.
 */
export function useMascotLine(moment: MascotMoment, n?: number): string {
  const t = useT();
  const [picked, setPicked] = useState(() => ({ moment, index: Math.random() }));
  if (picked.moment !== moment) setPicked({ moment, index: Math.random() });

  const lines = t.mascot.lines[moment];
  const line = lines[Math.floor(picked.index * lines.length)];
  return n === undefined ? line : line.replace('{n}', String(n));
}

/** The time-of-day greeting moment for the local clock. */
export function greetingMoment(date = new Date()): MascotMoment {
  const hour = date.getHours();
  if (hour >= 5 && hour < 12) return 'greetMorning';
  if (hour >= 12 && hour < 18) return 'greetAfternoon';
  if (hour >= 18 && hour < 23) return 'greetEvening';
  return 'greetNight';
}
