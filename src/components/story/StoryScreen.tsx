'use client';

import React, { useEffect, useState } from 'react';
import { ArrowLeft, Loader2, Trash2, Volume2 } from 'lucide-react';
import { StoryStart, WeaveStory, WovenWord } from '@/types/story';
import { deleteStory, fetchStory, storyErrorText } from '@/lib/api/story-client';
import { useT } from '@/i18n';
import { speakWord } from '@/lib/audio';
import { cardClass, secondaryClass } from '@/components/chain/ChainViews';

interface StoryScreenProps {
  start: StoryStart;
  onClose: () => void;
}

const play = (word: WovenWord) => {
  if (!word.audioUrl) {
    speakWord(word.headword);
    return;
  }
  void new Audio(word.audioUrl).play().catch(() => speakWord(word.headword));
};

/** One Weave Story: read it, tap a woven word to see what it means there. */
export const StoryScreen: React.FC<StoryScreenProps> = ({ start, onClose }) => {
  const t = useT().story;
  const [story, setStory] = useState<WeaveStory | null>(typeof start === 'number' ? null : start);
  const [openId, setOpenId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isBusy, setIsBusy] = useState(false);

  useEffect(() => {
    if (typeof start !== 'number') return;
    let isCurrent = true;
    fetchStory(start)
      .then((next) => isCurrent && setStory(next))
      .catch((err) => isCurrent && setError(storyErrorText(err)));
    return () => {
      isCurrent = false;
    };
  }, [start]);

  const remove = async () => {
    if (!story || isBusy) return;
    setIsBusy(true);
    setError(null);
    try {
      await deleteStory(story.id);
      onClose();
    } catch (err) {
      console.warn('Could not delete the story:', err);
      setError(storyErrorText(err));
      setIsBusy(false);
    }
  };

  const open = story?.words.find((word) => word.userWordId === openId);

  return (
    <div className="flex-1 min-h-0 flex flex-col bg-slate-50 dark:bg-slate-900">
      <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-4 md:px-8 py-5 pb-8 space-y-4">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onClose}
            aria-label={t.back}
            className="p-2 rounded-full hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h2 className="text-base font-black text-slate-900 dark:text-slate-100">{t.name}</h2>
          {story && (
            <button
              type="button"
              onClick={() => setIsDeleting(!isDeleting)}
              aria-label={t.delete}
              aria-expanded={isDeleting}
              className="ml-auto p-2 rounded-full hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-500"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>

        {isDeleting && (
          <div className="flex gap-2">
            <button type="button" disabled={isBusy} onClick={() => void remove()} className={`${secondaryClass} text-red-600`}>
              {t.confirmDelete}
            </button>
            <button type="button" onClick={() => setIsDeleting(false)} className={secondaryClass}>
              {t.keep}
            </button>
          </div>
        )}

        {error && (
          <p role="alert" className="text-sm font-bold text-amber-700 dark:text-amber-300 text-center">
            {error}
          </p>
        )}

        {story ? (
          <article className={`${cardClass} space-y-3`}>
            <h3 className="text-lg font-extrabold text-slate-900 dark:text-slate-100">
              {story.title}
            </h3>
            {story.paragraphs.map((segments, p) => (
              <p key={p} className="text-base leading-8 text-slate-800 dark:text-slate-200">
                {segments.map((segment, i) =>
                  segment.userWordId === null ? (
                    <React.Fragment key={i}>{segment.text}</React.Fragment>
                  ) : (
                    <button
                      key={i}
                      type="button"
                      lang="en"
                      aria-pressed={openId === segment.userWordId}
                      onClick={() =>
                        setOpenId(openId === segment.userWordId ? null : segment.userWordId)
                      }
                      className={`inline rounded-md px-0.5 -mx-0.5 font-extrabold underline decoration-dotted underline-offset-4 ${
                        openId === segment.userWordId
                          ? 'bg-blue-600 text-white'
                          : 'text-blue-700 dark:text-blue-300'
                      }`}
                    >
                      {segment.text}
                    </button>
                  ),
                )}
              </p>
            ))}
          </article>
        ) : (
          !error && <Loader2 className="w-6 h-6 animate-spin text-blue-600 mx-auto" />
        )}
      </div>

      {open && (
        <div
          role="status"
          className="shrink-0 px-4 md:px-8 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))] border-t border-blue-200 dark:border-slate-700"
        >
          <div className={`${cardClass} flex items-start gap-3`}>
            <div className="min-w-0 flex-1">
              <p className="font-extrabold text-slate-900 dark:text-slate-100">
                <span lang="en">{open.headword}</span>
                {open.ipaPronunciation && (
                  <span className="ml-2 text-xs font-normal text-slate-500">
                    {open.ipaPronunciation}
                  </span>
                )}
              </p>
              <p className="text-sm font-bold text-slate-700 dark:text-slate-200">{open.meaningVi}</p>
              <p lang="en" className="text-xs text-slate-500">
                {open.definition}
              </p>
            </div>
            <button
              type="button"
              onClick={() => play(open)}
              aria-label={t.listenTo(open.headword)}
              className="p-2.5 rounded-full bg-blue-600 text-white active:scale-95"
            >
              <Volume2 className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
