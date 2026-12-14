'use client';

import React, { useEffect, useRef, useState } from 'react';
import { ChevronRight, Loader2, Plus, Sparkles } from 'lucide-react';
import { StorySummary, WeaveStory } from '@/types/story';
import { MIN_STORY_WORDS, createStory, fetchStories, storyErrorText } from '@/lib/api/story-client';
import { soundFX } from '@/lib/audio';
import { trackEvent } from '@/lib/analytics';
import { cardClass, primaryClass, secondaryClass } from '@/components/chain/ChainViews';

const SHOWN = 5;

interface StoriesSectionProps {
  wordCount: number;
  /** Null while xu is switched off. */
  price: number | null;
  onOpen: (story: WeaveStory | number) => void;
  onOpenAddWord: () => void;
  /** The Suggested Words to pick from, offered when there are too few to write with. */
  onGetSuggestedWords: () => void;
}

/** The create button and the saved stories, newest first. */
export const StoriesSection: React.FC<StoriesSectionProps> = ({
  wordCount,
  price,
  onOpen,
  onOpenAddWord,
  onGetSuggestedWords,
}) => {
  const [stories, setStories] = useState<StorySummary[]>([]);
  const [showAll, setShowAll] = useState(false);
  const [isWriting, setIsWriting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // Writing takes a while: a story that lands after the learner has left this
  // screen waits in the list instead of taking the screen over.
  const isShownRef = useRef(true);

  useEffect(() => {
    isShownRef.current = true;
    fetchStories()
      .then((next) => isShownRef.current && setStories(next))
      .catch((err) => console.warn('Could not load saved stories:', err));
    return () => {
      isShownRef.current = false;
    };
  }, []);

  const write = async () => {
    soundFX.playPop();
    setError(null);
    setIsWriting(true);
    try {
      const story = await createStory();
      trackEvent('story_create', { item_count: story.words.length });
      if (isShownRef.current) onOpen(story);
    } catch (err) {
      console.warn('Could not write a story:', err);
      if (!isShownRef.current) return;
      setError(storyErrorText(err));
      setIsWriting(false);
    }
  };

  const hasTooFew = wordCount < MIN_STORY_WORDS;

  return (
    <>
      <p className="text-sm text-slate-600 dark:text-slate-300">
        Một truyện ngắn tiếng Việt, cài các từ tiếng Anh bạn đã lưu. Đoán nghĩa theo mạch truyện,
        chạm vào từ để xem lại.
      </p>

      {hasTooFew ? (
        <div className={`${cardClass} space-y-3 text-center`}>
          <p className="text-sm font-extrabold text-slate-900 dark:text-slate-100">
            Cần ít nhất {MIN_STORY_WORDS} từ để viết truyện
          </p>
          <button type="button" onClick={onGetSuggestedWords} className={`${primaryClass} flex items-center justify-center gap-1.5`}>
            <Sparkles className="w-4 h-4" /> Lấy từ gợi ý
          </button>
          <button type="button" onClick={onOpenAddWord} className={`${secondaryClass} flex items-center justify-center gap-1.5`}>
            <Plus className="w-4 h-4" /> Thêm từ mới
          </button>
        </div>
      ) : (
        <button
          type="button"
          disabled={isWriting}
          onClick={() => void write()}
          className={`${primaryClass} flex items-center justify-center gap-2`}
        >
          {isWriting ? <Loader2 className="w-5 h-5 animate-spin" /> : <Sparkles className="w-5 h-5" />}
          {isWriting ? 'Memo đang viết truyện…' : `Viết truyện mới${price ? ` (${price} xu)` : ''}`}
        </button>
      )}

      {error && (
        <p role="alert" className="text-sm font-bold text-amber-700 dark:text-amber-300 text-center">
          {error}
        </p>
      )}

      {stories.length > 0 && (
        <section className={`${cardClass} space-y-1.5`}>
          <h3 className="text-sm font-extrabold text-slate-900 dark:text-slate-100">
            Truyện đã lưu
          </h3>
          {(showAll ? stories : stories.slice(0, SHOWN)).map((story) => (
            <button
              key={story.id}
              type="button"
              onClick={() => onOpen(story.id)}
              className="w-full flex items-center gap-2 p-2.5 rounded-2xl border-2 border-slate-200 dark:border-slate-700 text-left"
            >
              <span className="min-w-0">
                <span className="block truncate text-sm font-semibold text-slate-700 dark:text-slate-300">
                  {story.title}
                </span>
                <span className="block truncate text-xs text-slate-500">
                  {story.headwords.join(', ')}
                </span>
              </span>
              <ChevronRight className="w-4 h-4 ml-auto shrink-0 text-slate-400" />
            </button>
          ))}
          {stories.length > SHOWN && (
            <button
              type="button"
              onClick={() => setShowAll(!showAll)}
              className="text-xs font-bold text-blue-600 dark:text-blue-400"
            >
              {showAll ? 'Thu gọn' : `Xem tất cả (${stories.length})`}
            </button>
          )}
        </section>
      )}
    </>
  );
};
