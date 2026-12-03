import { CEFRLevel } from '@/types';

/** What a learner says they are learning English for; the server's spelling. */
export type StudyAim = 'ielts' | 'toeic' | 'everyday';

export const STUDY_AIMS: { id: StudyAim; label: string; hint: string; emoji: string }[] = [
  { id: 'ielts', label: 'IELTS', hint: 'Ôn thi học thuật', emoji: '🎓' },
  { id: 'toeic', label: 'TOEIC', hint: 'Ôn thi, đi làm', emoji: '💼' },
  { id: 'everyday', label: 'Hằng ngày', hint: 'Giao tiếp, đời sống', emoji: '💬' },
];

export function isStudyAim(value: unknown): value is StudyAim {
  return STUDY_AIMS.some((aim) => aim.id === value);
}

/**
 * The three levels a learner chooses between. Each covers some CEFR bands and
 * stores one of them (`value`) when picked.
 */
export const LEVEL_BANDS: { value: CEFRLevel; covers: CEFRLevel[]; label: string; hint: string }[] = [
  { value: 'A2', covers: ['A1', 'A2'], label: 'Mới bắt đầu', hint: 'A1–A2' },
  { value: 'B1', covers: ['B1'], label: 'Trung bình', hint: 'B1' },
  { value: 'B2', covers: ['B2', 'C1', 'C2'], label: 'Khá', hint: 'B2 trở lên' },
];

/**
 * The daily word goals a learner picks from — the same four Settings offers —
 * with roughly how long each takes, so a new learner can pick by time.
 */
export const DAILY_GOALS: { words: number; hint: string }[] = [
  { words: 5, hint: '~3 phút' },
  { words: 10, hint: '~5 phút' },
  { words: 20, hint: '~10 phút' },
  { words: 30, hint: '~15 phút' },
];
