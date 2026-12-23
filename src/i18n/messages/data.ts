/**
 * Labels for the app's fixed option lists (src/data/*), keyed by their ids.
 * The data files keep the ids and structure; their user-facing text lives here.
 */
const vi = {
  studyAims: {
    ielts: { label: 'IELTS', hint: 'Ôn thi học thuật' },
    toeic: { label: 'TOEIC', hint: 'Ôn thi, đi làm' },
    everyday: { label: 'Hằng ngày', hint: 'Giao tiếp, đời sống' },
  },
  /** Keyed by `LEVEL_BANDS[].value`. */
  levelBands: {
    A2: { label: 'Mới bắt đầu', hint: 'A1–A2' },
    B1: { label: 'Trung bình', hint: 'B1' },
    B2: { label: 'Khá', hint: 'B2 trở lên' },
  } as Record<string, { label: string; hint: string }>,
  /** How long a daily goal takes, in minutes. */
  dailyGoalHint: (minutes: number) => `~${minutes} phút`,
  wordCount: (n: number) => `${n} từ`,
  /** Keyed by `STARTER_TOPICS[].id`. A topic's label also names the vocabulary set it creates. */
};

const en: typeof vi = {
  studyAims: {
    ielts: { label: 'IELTS', hint: 'Academic exam prep' },
    toeic: { label: 'TOEIC', hint: 'Exam prep, work' },
    everyday: { label: 'Everyday', hint: 'Conversation, daily life' },
  },
  levelBands: {
    A2: { label: 'Beginner', hint: 'A1–A2' },
    B1: { label: 'Intermediate', hint: 'B1' },
    B2: { label: 'Upper-intermediate', hint: 'B2 and up' },
  },
  dailyGoalHint: (minutes) => `~${minutes} min`,
  wordCount: (n) => `${n} ${n === 1 ? 'word' : 'words'}`,
};

const messages = { vi, en };
export default messages;
