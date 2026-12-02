/**
 * Confetti and a buzz for the moments worth marking: a finished run, the daily
 * goal filled. `canvas-confetti` is imported on first use so it never weighs
 * on the first paint. Everything here is a no-op on the server and under
 * `prefers-reduced-motion`.
 */

/** Today as a Vietnam (UTC+7) day, the app's notion of "today". */
export function vietnamDay(now = Date.now()): string {
  return new Date(now + 7 * 60 * 60 * 1000).toISOString().slice(0, 10);
}

function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
}

/** `--blue-500` etc. are "r g b" channel triples; confetti wants hex. */
function accentColour(variable: string, fallback: string): string {
  const value = getComputedStyle(document.documentElement).getPropertyValue(variable).trim();
  const channels = value.split(/\s+/).map(Number);
  if (channels.length !== 3 || channels.some(Number.isNaN)) return fallback;
  return `#${channels.map((c) => c.toString(16).padStart(2, '0')).join('')}`;
}

/**
 * `big` fires from both bottom corners and the middle (a finished run);
 * `small` is one burst from the middle (the daily goal).
 */
export async function burstConfetti(size: 'big' | 'small' = 'big'): Promise<void> {
  if (typeof window === 'undefined' || prefersReducedMotion()) return;
  const confetti = (await import('canvas-confetti')).default;
  const colors = [
    accentColour('--blue-400', '#818cf8'),
    accentColour('--blue-600', '#4f46e5'),
    '#fbbf24',
    '#f472b6',
    '#ffffff',
  ];
  const base = { colors, zIndex: 120, disableForReducedMotion: true, ticks: 220 };

  if (size === 'small') {
    confetti({ ...base, particleCount: 70, spread: 70, startVelocity: 38, origin: { x: 0.5, y: 0.45 } });
    return;
  }
  confetti({ ...base, particleCount: 60, angle: 60, spread: 60, startVelocity: 58, origin: { x: 0, y: 0.9 } });
  confetti({ ...base, particleCount: 60, angle: 120, spread: 60, startVelocity: 58, origin: { x: 1, y: 0.9 } });
  setTimeout(() => {
    confetti({ ...base, particleCount: 90, spread: 100, startVelocity: 32, scalar: 1.1, origin: { x: 0.5, y: 0.35 } });
  }, 250);
}

/** A short buzz on phones that have one; silently nothing elsewhere. */
export function vibrate(pattern: number | number[]): void {
  if (typeof navigator === 'undefined' || prefersReducedMotion()) return;
  try {
    navigator.vibrate?.(pattern);
  } catch {
    // Some browsers throw when vibration is blocked by a permissions policy.
  }
}
