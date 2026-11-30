'use client';

import React from 'react';

/** A key press meant for a text field or a browser shortcut, not for the card. */
export function isTypingOrShortcut(e: KeyboardEvent): boolean {
  if (e.metaKey || e.ctrlKey || e.altKey || e.repeat) return true;
  const target = e.target as HTMLElement | null;
  return Boolean(
    target &&
      (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)),
  );
}

/** The key that picks each rating: 1 Quên, 2 Hơi nhớ, 3 Nhớ rõ. */
export const RATING_KEYS = ['1', '2', '3'];

export const KeyHint: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  // Only where a keyboard is likely; a phone has none to press.
  <kbd className="hidden md:inline-flex items-center justify-center min-w-[1.25rem] h-5 px-1 rounded-md border border-current text-[10px] font-bold opacity-60">
    {children}
  </kbd>
);
