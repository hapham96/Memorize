import { LessonGrade, TrialResult } from '@/types/lesson';

// A finished Trial Lesson, kept until the visitor signs up. A cookie rather
// than localStorage, because the landing page and the app are different origins
// that only share the parent domain (as in `signup-source.ts`).

const COOKIE = 'memorize_trial';
const DAYS = 30;
const GRADES: LessonGrade[] = ['10', '11', '12', 'other'];

function write(value: string, maxAge: number) {
  const domain = /(^|\.)memoraise\.pro\.vn$/.test(location.hostname)
    ? ';domain=memoraise.pro.vn;secure'
    : '';
  document.cookie = `${COOKIE}=${value};path=/;max-age=${maxAge};samesite=lax${domain}`;
}

export function saveTrial(trial: TrialResult): void {
  write(encodeURIComponent(JSON.stringify(trial)), DAYS * 24 * 60 * 60);
}

export function clearTrial(): void {
  write('', 0);
}

export function loadTrial(): TrialResult | null {
  if (typeof document === 'undefined') return null;
  const raw = new RegExp(`(?:^|; )${COOKIE}=([^;]+)`).exec(document.cookie)?.[1];
  if (!raw) return null;
  try {
    const trial = JSON.parse(decodeURIComponent(raw)) as TrialResult;
    const isUsable =
      GRADES.includes(trial.grade) && Array.isArray(trial.learnt) && Array.isArray(trial.known);
    return isUsable ? trial : null;
  } catch {
    return null;
  }
}
