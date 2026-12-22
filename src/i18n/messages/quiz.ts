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
  coachFront: 'Đọc từ, thử tự nhớ nghĩa trong đầu, rồi lật thẻ để kiểm tra.',
  showAnswer: 'Xem đáp án',
  howWell: 'Bạn nhớ từ này thế nào?',
  appliesToAll: (n: number) => ` (áp dụng cho cả ${n} nghĩa)`,
  coachRate: 'Chọn thật lòng: từ bạn quên sẽ được nhắc lại sớm hơn.',
  /** FirstRunResultModal. */
  firstRun: {
    title: (n: number) => `Bạn vừa học ${n} từ đầu tiên!`,
    tomorrow: (n: number) => `Mai: ôn lại ${n} từ này`,
    nextReview: (when: string) => `Lần ôn tiếp theo: ${when}`,
    scheduled: 'Memo đã lên lịch ôn cho bạn',
    explain:
      'Mỗi lần bạn nhớ được, khoảng cách đến lần ôn sau sẽ dài ra: 1 ngày, rồi gần 1 tuần, rồi vài tuần. Từ bạn quên sẽ quay lại sớm hơn. Cứ mở app khi Memo nhắc, phần còn lại để app lo.',
    continue: 'Tiếp tục',
  },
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
  coachFront: 'Read the word, try to recall its meaning, then flip the card to check.',
  showAnswer: 'Show answer',
  howWell: 'How well did you remember it?',
  appliesToAll: (n) => ` (applies to all ${n} meanings)`,
  coachRate: 'Be honest: words you forget come back sooner.',
  firstRun: {
    title: (n) => `You just learnt your first ${n} ${n === 1 ? 'word' : 'words'}!`,
    tomorrow: (n) => `Tomorrow: review ${n === 1 ? 'this word' : `these ${n} words`}`,
    nextReview: (when) => `Next review: ${when}`,
    scheduled: 'Memo has scheduled your reviews',
    explain:
      "Each time you remember a word, the gap until its next review grows: 1 day, then about a week, then a few weeks. Words you forget come back sooner. Just open the app when Memo reminds you, and it takes care of the rest.",
    continue: 'Continue',
  },
};

const messages = { vi, en };
export default messages;
