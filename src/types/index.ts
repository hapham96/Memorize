export type LevelDifficulty = 'A1' | 'A2' | 'B1' | 'B2' | 'C1';

/**
 * The learner's own CEFR proficiency, asked once after sign-up and editable in
 * settings. Distinct from `LevelDifficulty`, which grades a *word* and stops at
 * C1 because that is all `GET /words` ever returns.
 */
export type CEFRLevel = 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';

/**
 * The set is open: names come from `GET /vocabulary-sets`, so the app cannot
 * close it. The listed members are only the names the app ships copy and
 * decoration for (and `Custom`, the local bucket) — any other string is
 * equally valid.
 */
export type WordCategory =
  | 'IELTS'
  | 'TOEIC'
  | 'TOEFL'
  | 'Daily Life'
  | 'Business'
  | 'Academic'
  | 'Travel'
  | 'Technology'
  | 'Emotions'
  | 'Idioms & Phrasal Verbs'
  | 'Custom'
  | (string & {});

/**
 * A row of `GET /vocabulary-sets`, fetched once per sign-in and cached
 * locally. A word belongs to exactly one of these (`vocabularySetId`),
 * replacing the old many-categories-per-word model.
 */
export interface VocabularySet {
  id: number;
  userId: number;
  name: string;
  description: string | null;
  isDefault: boolean;
  createdAt: string;
}

/**
 * One sense of a word: the backend keeps a `definitions[]` row per meaning, each
 * with its own part of speech and examples. The flat `definition`/`example`
 * fields on `Word` stay the primary sense so everything that reads them keeps
 * working; cards that can show more read this list instead.
 */
export interface WordMeaning {
  /**
   * The backend `definitions[]` row this sense came from — the id
   * `/words/:id/definitions/:definitionId` addresses. Absent on a sense that
   * only exists on this device (a locally added word not yet synced, or one
   * rebuilt from the flat fields), which is exactly when it cannot be edited or
   * deleted on the server.
   */
  definitionId?: number;
  /** Part of speech in the app's short form (`n.`, `v.`); empty when unknown. */
  pos: string;
  definition: string;
  /** The meaning in Vietnamese; `shownMeaning` decides what goes where. */
  meaningVi?: string;
  /** English example sentence, `''` when the meaning has none. */
  example: string;
  /** Vietnamese translation of `example`, `''` when the meaning has none. */
  translation: string;
  /**
   * Every English example the sense carries, `example` first. A card shows only
   * the primary one; the word detail view lists them. Absent on stored words
   * saved before it existed and on locally rebuilt senses.
   */
  examples?: string[];
}

export interface Word {
  id: string;
  word: string;
  ipa: string;
  pos: string; // Part of speech: n., v., adj., adv.
  /**
   * The primary sense's meaning — what the back of a card shows. Optional
   * because a placeholder built for a word this device has never seen carries
   * none; `getWordMeanings` is what readers should go through.
   */
  definition?: string;
  /** The primary sense's meaning in Vietnamese, when it has one. */
  meaningVi?: string;
  example: string;
  translation: string;
  /** Every sense the word carries, primary first. Absent on older stored words. */
  meanings?: WordMeaning[];
  /**
   * Recorded pronunciation from the backend, preferred over speech synthesis
   * when present. Absent on locally added words until `/words` answers.
   */
  audioUrl?: string;
  level: LevelDifficulty;
  category: WordCategory;
  mnemonic?: string;
}

export type SRSState = 'new' | 'learning' | 'review' | 'mastered';

/**
 * One row of the account's word library, as `GET /words` reports it: the word
 * plus whatever progress the row carried. Lives here rather than beside the
 * client because the cache in `storage.ts` stores these verbatim, and
 * `storage.ts` cannot import from the API layer without a cycle.
 */
export interface UserWordListItem {
  word: Word;
  /** When the account added it: the earliest `createdAt` of its meanings. */
  addedAt?: string;
  /**
   * When it first got past the learning steps: the earliest `graduatedAt` of its
   * meanings. `null` while none has; absent on a row that did not report it.
   */
  graduatedAt?: string | null;
  /** SRS status, only when the row reported the account's progress. */
  state?: SRSState;
  /** When the word is next due, when the row reported it. */
  dueAt?: string;
  /**
   * When its earliest graduated meaning is due, i.e. a review rather than
   * practice. `null` for none; absent on a row cached before this was kept.
   */
  reviewDueAt?: string | null;
  /** The set the word is filed under; absent for a word only on this device. */
  vocabularySetId?: number;
  /** Whether the account starred it, when the row reported it. */
  isFavorite?: boolean;
}

export interface SRSData {
  userWordId?: number | string;
  wordId: string;
  interval: number; // in days
  easeFactor: number; // default 2.5
  repetitions: number;
  lastReviewed: string | null; // ISO string
  nextReviewDate: string; // ISO string
  state: SRSState;
}

/** `GET /users/progress` — everything here is counted by the server. */
export interface LearningProgress {
  xp: number;
  level: number;
  /** XP earned inside the current level, `0 .. xpPerLevel - 1`. */
  xpIntoLevel: number;
  xpPerLevel: number;
  streak: number;
  /** Whether a streak action already happened today (UTC). */
  activeToday: boolean;
  bestStreak: number;
  totalReviews: number;
  correctReviews: number;
  totalSessions: number;
}

/** Reviews submitted on one UTC day, from `GET /stats/activity`. */
export interface ActivityDay {
  /** `YYYY-MM-DD` */
  date: string;
  count: number;
}

export interface UserProgress {
  name: string;
  /** Account email from the API session. */
  email: string;
  /** Numeric user id from the JWT `sub` claim; null if the token carried none. */
  userId: number | null;
  avatar: string;
  dailyGoal: number; // e.g. 20 words
  wordsLearned: number;
  masteredCount: number;
  favorites: string[]; // word IDs
}

/**
 * One row of the "top learners" board on the stats screen. `rank` is assigned by
 * the app from the sorted order, not read off the wire.
 */
export interface LeaderboardEntry {
  userId: number;
  rank: number;
  name: string;
  /** Points earned inside the board's month — what the rows are ordered by. */
  score: number;
}

/**
 * The monthly board: the rows plus the month they belong to. `period` is null
 * when the response carried no readable date, which only costs the month label.
 */
export interface Leaderboard {
  period: Date | null;
  entries: LeaderboardEntry[];
}

export type ActiveTab = 'home' | 'learn' | 'stats' | 'profile';
