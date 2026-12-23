/** What "Bạn đang học" is answered with; `other` is "Khác". */
export type LessonGrade = '10' | '11' | '12' | 'other';

export interface LessonMeaning {
  definition: string;
  meaningVi: string | null;
  partOfSpeech: string | null;
  example: string | null;
}

export interface LessonOption {
  definition: string;
  meaningVi: string | null;
}

export interface LessonWord {
  headword: string;
  ipaPronunciation: string | null;
  audioUrl: string | null;
  meanings: LessonMeaning[];
}

export interface LessonQuestion {
  id: number;
  kind: 'new' | 'review';
  step: 'pick' | 'type';
  /** A new word not answered yet: it is shown first, with its meaning. */
  isFirstLook: boolean;
  /** Null while the word is being typed. */
  headword: string | null;
  ipaPronunciation: string | null;
  audioUrl: string | null;
  meanings: LessonMeaning[];
  options: LessonOption[];
}

export interface Lesson {
  id: string;
  started: boolean;
  finished: boolean;
  /** Made with "Học thêm 5 từ". */
  extra: boolean;
  reviewCount: number;
  newCount: number;
  doneCount: number;
  question: LessonQuestion | null;
  learnt: LessonWord[];
}

/** A Topic Set and how far the learner is through it. */
export interface TopicProgress {
  id: string;
  name: string;
  done: number;
  total: number;
}

export interface TodayLesson {
  /** Null until the learner has said it; then everything below is empty too. */
  grade: LessonGrade | null;
  doneToday: boolean;
  lesson: Lesson | null;
  topic: TopicProgress | null;
  /** The one that follows, once `topic` is finished. */
  nextTopic: TopicProgress | null;
  tomorrow: { reviewCount: number; newCount: number } | null;
}

export interface LessonAnswer {
  choice?: number;
  /** Empty for "Hiện đáp án", which is a miss. */
  answer?: string;
}

export interface LessonAnswerResult {
  isCorrect: boolean;
  word: LessonWord;
}

export interface LessonPlan {
  grade: LessonGrade | null;
  topicSetId: string | null;
  topics: TopicProgress[];
}

export type LessonRating = 'tooEasy' | 'right' | 'tooHard';

export interface TrialWord {
  headword: string;
  ipaPronunciation: string;
  meaning: LessonMeaning;
  blankedExample: string | null;
  options: LessonOption[];
  /** Position of the right option. */
  correct: number;
}

/** A finished Trial Lesson, as the account made after it claims it. */
export interface TrialResult {
  grade: LessonGrade;
  topicSetId?: string;
  learnt: string[];
  known: string[];
}
