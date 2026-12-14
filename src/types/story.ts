/** Wire shapes of the Weave Story, "Truyện chêm" (`/weave-stories`). */

export interface StorySegment {
  text: string;
  /** Null for the Vietnamese around the woven words. */
  userWordId: number | null;
}

export interface WovenWord {
  userWordId: number;
  headword: string;
  ipaPronunciation: string | null;
  audioUrl: string | null;
  definition: string;
  partOfSpeech: string | null;
  /** What it means where it stands. */
  meaningVi: string;
}

export interface WeaveStory {
  id: number;
  createdAt: string;
  title: string;
  paragraphs: StorySegment[][];
  words: WovenWord[];
}

export interface StorySummary {
  id: number;
  createdAt: string;
  title: string;
  headwords: string[];
}

/** What the story screen was opened for: one just made, or a saved one. */
export type StoryStart = WeaveStory | number;
