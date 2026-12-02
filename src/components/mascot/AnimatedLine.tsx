'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { useMascotMotion } from '@/lib/mascot-motion';

const EMOJI = /\p{Extended_Pictographic}/u;
const EASE_OUT = [0.22, 1, 0.36, 1] as const;
const WORD_STAGGER = 0.06;

/**
 * Memo's line written in word by word, each word rising out of a blur, with
 * the trailing emoji popping in last and then rocking gently. Keyed by the
 * text, so a new line plays again. With mascot motion off (the setting or
 * reduced motion) it is plain text.
 */
export const AnimatedLine: React.FC<{ text: string }> = ({ text }) => {
  const animate = useMascotMotion();
  if (!animate) return <>{text}</>;

  const words = text.split(' ');
  const last = words[words.length - 1];
  const emoji = EMOJI.test(last) ? last : null;
  const body = emoji ? words.slice(0, -1) : words;

  return (
    <span key={text}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {body.map((word, i) => (
          <React.Fragment key={i}>
            <motion.span
              className="inline-block"
              initial={{ opacity: 0, y: 8, filter: 'blur(4px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              transition={{ delay: i * WORD_STAGGER, duration: 0.4, ease: EASE_OUT }}
            >
              {word}
            </motion.span>{' '}
          </React.Fragment>
        ))}
        {emoji && (
          <motion.span
            className="inline-block"
            initial={{ opacity: 0, scale: 0, rotate: -40 }}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            transition={{
              delay: body.length * WORD_STAGGER + 0.1,
              type: 'spring',
              stiffness: 420,
              damping: 12,
            }}
          >
            {/* A separate element: framer owns the outer transform. */}
            <span className="greet-emoji inline-block">{emoji}</span>
          </motion.span>
        )}
      </span>
    </span>
  );
};
