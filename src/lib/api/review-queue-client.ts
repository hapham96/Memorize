import { CEFRLevel } from "@/types";
import { BackendDueReview } from "@/types/word";
import { normalizeSRSState } from "@/lib/srs";
import { getAsync, postAsync } from "./client";
import { addWordsBulk, invalidateUserWordLibrary } from "./word-client";
import { createVocabularySet } from "./category-client";
import { tNow } from "@/i18n";
import type { StudyAim } from "@/data/studyAims";
import type { StarterTopic } from "@/data/starterTopics";

/** The most words one run from the home button holds. */
export const RUN_SIZE = 20;

const isGraduated = (status?: string | null) => {
  const state = normalizeSRSState(status);
  return state === "review" || state === "mastered";
};

/** Whether a queued word has a graduated meaning due: a review, not learning. */
export const needsReview = (row: BackendDueReview) =>
  row.definitions.some((definition) => isGraduated(definition.status));

/**
 * The words of the next run: those to review first, then the ones part way
 * through learning, then new ones.
 */
export function nextRun(queue: BackendDueReview[]): BackendDueReview[] {
  const rank = ({ definitions }: BackendDueReview) => {
    if (definitions.some((d) => isGraduated(d.status))) return 0;
    return definitions.some((d) => normalizeSRSState(d.status) === "learning") ? 1 : 2;
  };
  return [...queue].sort((a, b) => rank(a) - rank(b)).slice(0, RUN_SIZE);
}

export interface QueueCounts {
  fresh: number;
  again: number;
}

/**
 * Every due word of any phase: what the home button counts and studies. Unlike
 * `/reviews/due` it includes new and learning words.
 */
export async function getReviewQueue(): Promise<BackendDueReview[]> {
  return getAsync<BackendDueReview[]>("/reviews/queue", { auth: true });
}

/**
 * How many queued words are brand new or still being learned, and how many are
 * coming back for review. A word with a graduated meaning due counts as the latter.
 */
export function countQueue(queue: BackendDueReview[]): QueueCounts {
  const again = queue.filter(needsReview).length;

  return { fresh: queue.length - again, again };
}

export interface StarterWord {
  headword: string;
  partOfSpeech: string;
  definition: string;
  meaningVi: string;
}

/**
 * The next words of a Study Aim and level the account lacks, ten at most; empty
 * once the list is used up.
 */
export async function fetchStarterWords(
  cefrLevel?: CEFRLevel,
  studyAim?: StudyAim,
): Promise<StarterWord[]> {
  const params = new URLSearchParams();
  if (cefrLevel) params.set("cefrLevel", cefrLevel);
  if (studyAim) params.set("studyAim", studyAim);
  const query = params.toString();
  return getAsync<StarterWord[]>(`/starter-words${query ? `?${query}` : ""}`, { auth: true });
}

/**
 * Adds the picked Suggested Words; the `skipped` (unticked) ones are not offered
 * again. Calling twice is harmless.
 */
export async function giveStarterWords(
  cefrLevel?: CEFRLevel,
  studyAim?: StudyAim,
  headwords?: string[],
  skipped?: string[],
): Promise<{ added: number }> {
  const result = await postAsync<{ added: number }>(
    "/starter-words",
    { cefrLevel, studyAim, headwords, skipped },
    { auth: true },
  );
  invalidateUserWordLibrary();
  return result;
}

/**
 * Adds a Topic Set's words to the account, filed under a vocabulary set named
 * after the topic so it can be practised on its own later. A set that cannot be
 * made (the name already taken, say) is not worth failing over: the words then
 * land in the default set. Returns how many words the backend took; a word the
 * account already has fails on its own row and is simply not counted.
 */
export async function addStarterTopic(topic: StarterTopic): Promise<number> {
  let vocabularySetId: number | undefined;
  try {
    vocabularySetId = (await createVocabularySet(tNow().data.topics[topic.id]?.label ?? topic.label)).id;
  } catch (err) {
    console.warn("Could not create the topic's vocabulary set:", err);
  }

  const results = await addWordsBulk({
    words: topic.words.map((word) => ({
      headword: word.headword,
      ...(vocabularySetId !== undefined ? { vocabularySetId } : {}),
      ipaPronunciation: word.ipa,
      cefrLevel: word.cefrLevel,
      definitions: [
        {
          definition: word.definition,
          meaningVi: word.meaningVi,
          partOfSpeech: word.partOfSpeech,
          example: word.example,
        },
      ],
    })),
  });
  return results.filter((result) => result.success).length;
}
