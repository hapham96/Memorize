/** UI copy for the "quiz" namespace. `en` must carry every key `vi` has. */
const vi = {
  /** The three self-ratings, keyed by `FLASHCARD_RATINGS[].id`. */
  ratings: {
    forgot: 'Quên',
    unsure: 'Hơi nhớ',
    remembered: 'Nhớ rõ',
  },
  progress: (current: number, total: number) => `Từ ${current} / ${total}`,
  tapToFlip: 'Chạm thẻ để lật',
  listen: 'Nghe',
  meaningsToReview: (n: number) => `${n} nghĩa cần ôn tập`,
  recallFirst: '💡 Hãy nhẩm nghĩa trước khi xem đáp án',
  meaningAndExample: 'Nghĩa và ví dụ',
  meaningOf: (current: number, total: number) => `Nghĩa ${current}/${total}`,
  example: 'Ví dụ:',
  previousMeaning: 'Nghĩa trước',
  nextMeaning: 'Nghĩa tiếp theo',
  meaningN: (n: number) => `Nghĩa ${n}`,
  mnemonic: (text: string) => `💡 Mẹo nhớ: ${text}`,
  showAnswer: 'Xem đáp án',
  howWell: 'Bạn nhớ từ này thế nào?',
  appliesToAll: (n: number) => ` (áp dụng cho cả ${n} nghĩa)`,
};

const en: typeof vi = {
  ratings: {
    forgot: 'Forgot',
    unsure: 'Unsure',
    remembered: 'Got it',
  },
  progress: (current, total) => `Word ${current} / ${total}`,
  tapToFlip: 'Tap card to flip',
  listen: 'Listen',
  meaningsToReview: (n) => `${n} ${n === 1 ? 'meaning' : 'meanings'} to review`,
  recallFirst: '💡 Try to recall the meaning before you look',
  meaningAndExample: 'Meaning & example',
  meaningOf: (current, total) => `Meaning ${current}/${total}`,
  example: 'Example:',
  previousMeaning: 'Previous meaning',
  nextMeaning: 'Next meaning',
  meaningN: (n) => `Meaning ${n}`,
  mnemonic: (text) => `💡 Memory tip: ${text}`,
  showAnswer: 'Show answer',
  howWell: 'How well did you remember it?',
  appliesToAll: (n) => ` (applies to all ${n} meanings)`,
};

const messages = { vi, en };
export default messages;
