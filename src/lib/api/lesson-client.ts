import {
  LessonAnswer,
  LessonAnswerResult,
  LessonGrade,
  LessonPlan,
  LessonRating,
  TodayLesson,
  TopicProgress,
  TrialResult,
  TrialWord,
} from "@/types/lesson";
import { getAsync, postAsync, putAsync } from "./client";

// The Daily Lesson. 409 (replaced, or the question has moved on) and 410 (could
// not be restored) both mean: ask for today's again.

const auth = { auth: true };

export const fetchTodayLesson = () => getAsync<TodayLesson>("/lessons/today", auth);

/** "Học thêm 5 từ". Gives back the lesson under way if there is one. */
export const startExtraLesson = () => postAsync<TodayLesson>("/lessons/extra", {}, auth);

export const answerLesson = (lessonId: string, questionId: number, answer: LessonAnswer) =>
  postAsync<LessonAnswerResult & { today: TodayLesson }>(
    `/lessons/${lessonId}/answers`,
    { questionId, ...answer },
    auth,
  );

/** "Tôi biết từ này". */
export const skipLessonWord = (lessonId: string, questionId: number) =>
  postAsync<TodayLesson>(`/lessons/${lessonId}/skipped`, { questionId }, auth);

export const fetchLessonPlan = () => getAsync<LessonPlan>("/lessons/plan", auth);

export const saveLessonPlan = (grade: LessonGrade, topicSetId?: string) =>
  putAsync<LessonPlan>("/lessons/plan", { grade, topicSetId }, auth);

export const rateTodayLesson = (rating: LessonRating) =>
  putAsync<void>("/lessons/today/rating", { rating }, auth);

/** The set "Từ trên lớp", made the first time. */
export const fetchClassSet = () =>
  postAsync<{ id: number; name: string }>("/lessons/class-set", {}, auth);

/** The first words of a theme, for a visitor with no account. */
export function fetchTrial(
  grade: LessonGrade,
  topicSetId: string | undefined,
  known: string[],
): Promise<{ topic: TopicProgress | null; words: TrialWord[] }> {
  const params = new URLSearchParams({ grade });
  if (topicSetId) params.set("topicSetId", topicSetId);
  if (known.length) params.set("known", known.join(","));
  return getAsync(`/lessons/trial?${params}`);
}

/** 409: the account is not from today, or has already started. */
export const claimTrial = (trial: TrialResult) =>
  postAsync<TodayLesson>("/lessons/trial/claim", trial, auth);
