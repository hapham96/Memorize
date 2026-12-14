import { StorySummary, WeaveStory } from "@/types/story";
import { ApiError, deleteAsync, getAsync, postAsync } from "./client";

const auth = { auth: true };

export const MIN_STORY_WORDS = 4;
export const STORY_NAME = "Truyện chêm · Diglot Weave";

/** A paid AI call. The server chooses the words. */
export async function createStory(): Promise<WeaveStory> {
  return postAsync<WeaveStory>("/weave-stories", {}, auth);
}

export async function fetchStories(): Promise<StorySummary[]> {
  return getAsync<StorySummary[]>("/weave-stories", auth);
}

export async function fetchStory(id: number): Promise<WeaveStory> {
  return getAsync<WeaveStory>(`/weave-stories/${id}`, auth);
}

export async function deleteStory(id: number): Promise<void> {
  await deleteAsync(`/weave-stories/${id}`, auth);
}

export function storyErrorText(err: unknown): string {
  const status = err instanceof ApiError ? err.status : 0;
  // The server words "not enough xu" for the User.
  if (status === 402) return (err as ApiError).message;
  if (status === 429) return "Hết lượt tạo truyện hôm nay rồi, mai thử lại nhé.";
  if (status === 422) return `Cần ít nhất ${MIN_STORY_WORDS} từ để viết truyện.`;
  if (status === 404) return "Truyện này không còn nữa.";
  return "Chưa làm được, kiểm tra kết nối rồi thử lại nhé.";
}
