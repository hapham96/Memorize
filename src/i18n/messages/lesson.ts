/** UI copy for the "lesson" namespace. `en` must carry every key `vi` has. */
const vi = {
  /** GradeScreen. */
  gradeQuestion: 'Bạn đang học lớp mấy?',
  gradeWhy: 'Để Memo chọn từ hợp với bạn. Mỗi ngày 5 từ.',
  grades: { '10': 'Lớp 10', '11': 'Lớp 11', '12': 'Lớp 12', other: 'Khác' },
  /** Passes by the grade or the theme question. */
  later: 'Để sau',
  /** TopicScreen. */
  topicTitle: 'Chọn chủ đề để bắt đầu',
  topicHint: 'Đổi lại lúc nào cũng được, chủ đề đang học dở vẫn giữ chỗ.',
  topicSize: (done: number, total: number) => (done ? `${done}/${total} từ` : `${total} từ`),
  /** Keyed by the server's id; the themes of lớp 10, in order. */
  topics: {
    'grade-10-family': 'Gia đình và việc nhà',
    'grade-10-health': 'Sức khỏe',
    'grade-10-travel': 'Du lịch',
    'grade-10-music': 'Âm nhạc',
    'grade-10-environment': 'Môi trường',
    'grade-10-technology': 'Công nghệ',
    'grade-10-volunteering': 'Tình nguyện',
    'grade-10-online-learning': 'Học trực tuyến',
    'grade-10-inventions': 'Phát minh',
    'grade-10-gender-equality': 'Bình đẳng giới',
  } as Record<string, string>,
  /** LessonQuestionView. */
  leave: 'Thoát bài học',
  progress: 'Tiến độ bài học',
  listen: 'Nghe phát âm',
  continue: 'Tiếp tục',
  know: 'Tôi biết từ này',
  pickMeaning: 'Từ này nghĩa là gì?',
  reviewPick: 'Ôn lại: từ này nghĩa là gì?',
  typeWord: 'Gõ từ có nghĩa này',
  inputLabel: 'Gõ từ tiếng Anh',
  check: 'Kiểm tra',
  showAnswer: 'Hiện đáp án',
  correct: 'Đúng rồi!',
  answerIs: (word: string) => `Đáp án: ${word}`,
  comesBack: 'Từ này sẽ quay lại sau vài câu.',
  /** LessonEnd. */
  learnt: (n: number) => `Bạn vừa nhớ được ${n} từ`,
  reviewed: (n: number) => `Bạn vừa ôn ${n} từ`,
  tomorrow: (review: number, fresh: number) =>
    review && fresh
      ? `Mai: ôn ${review} từ, học ${fresh} từ mới.`
      : fresh
        ? `Mai: học ${fresh} từ mới.`
        : review
          ? `Mai: ôn ${review} từ.`
          : 'Thêm từ trên lớp để học tiếp nhé.',
  topicDone: (topic: string, total: number) => `Xong cả chủ đề ${topic}, ${total}/${total} từ!`,
  nextTopic: (topic: string) => `Mai học tiếp: ${topic}.`,
  startTopic: (topic: string) => `Học ${topic} luôn`,
  otherTopic: 'Chọn chủ đề khác',
  rateQuestion: 'Từ hôm nay thế nào?',
  ratings: { tooEasy: 'Quá dễ', right: 'Vừa', tooHard: 'Quá khó' },
  done: 'Xong',
  more: 'Học thêm 5 từ',
  addClassWords: 'Thêm từ của bài hôm nay',
  /** LessonHomeCard. */
  todayTitle: 'Bài hôm nay',
  doneTitle: 'Xong hôm nay!',
  nothingLeft: 'Bạn đã học hết từ có sẵn',
  start: (review: number, fresh: number) =>
    review && fresh
      ? `Ôn ${review} từ, học ${fresh} từ mới`
      : fresh
        ? `Học ${fresh} từ mới`
        : `Ôn ${review} từ`,
  resume: (done: number, total: number) => `Học tiếp (${done}/${total})`,
  classWordsHint: 'Từ thầy cô cho trên lớp, học trước ở bài tới',
  /** Profile. */
  gradeRow: 'Đang học',
  /** Errors. */
  retry: 'Thử lại',
  loadFailed: 'Chưa tải được bài học. Kiểm tra mạng rồi thử lại.',
  sendFailed: 'Chưa gửi được câu trả lời. Kiểm tra mạng rồi thử lại.',
  /** The Trial Lesson, on the landing page and right after sign-up. */
  trialLearnt: 'Tạo tài khoản để mai ôn lại.',
  signUp: 'Tạo tài khoản miễn phí',
  savingTrial: 'Đang lưu các từ bạn vừa học…',
};

const words = (n: number) => `${n} ${n === 1 ? 'word' : 'words'}`;

const en: typeof vi = {
  gradeQuestion: 'What grade are you in?',
  gradeWhy: 'So Memo can pick words that suit you. Five words a day.',
  grades: { '10': 'Grade 10', '11': 'Grade 11', '12': 'Grade 12', other: 'Other' },
  later: 'Later',
  topicTitle: 'Pick a theme to start',
  topicHint: 'You can change it any time; a theme you leave keeps its place.',
  topicSize: (done, total) => (done ? `${done}/${total} words` : words(total)),
  topics: {
    'grade-10-family': 'Family and housework',
    'grade-10-health': 'Health',
    'grade-10-travel': 'Travel',
    'grade-10-music': 'Music',
    'grade-10-environment': 'Environment',
    'grade-10-technology': 'Technology',
    'grade-10-volunteering': 'Volunteering',
    'grade-10-online-learning': 'Online learning',
    'grade-10-inventions': 'Inventions',
    'grade-10-gender-equality': 'Gender equality',
  },
  leave: 'Leave the lesson',
  progress: 'Lesson progress',
  listen: 'Listen',
  continue: 'Continue',
  know: 'I know this word',
  pickMeaning: 'What does this word mean?',
  reviewPick: 'Review: what does this word mean?',
  typeWord: 'Type the word with this meaning',
  inputLabel: 'Type the English word',
  check: 'Check',
  showAnswer: 'Show the answer',
  correct: 'Correct!',
  answerIs: (word) => `Answer: ${word}`,
  comesBack: 'This word comes back in a few questions.',
  learnt: (n) => `You just learnt ${words(n)}`,
  reviewed: (n) => `You just reviewed ${words(n)}`,
  tomorrow: (review, fresh) =>
    review && fresh
      ? `Tomorrow: review ${words(review)}, learn ${fresh} new.`
      : fresh
        ? `Tomorrow: learn ${fresh} new ${fresh === 1 ? 'word' : 'words'}.`
        : review
          ? `Tomorrow: review ${words(review)}.`
          : 'Add words from class to keep learning.',
  topicDone: (topic, total) => `${topic} is finished, ${total}/${total} words!`,
  nextTopic: (topic) => `Next up tomorrow: ${topic}.`,
  startTopic: (topic) => `Start ${topic} now`,
  otherTopic: 'Pick another theme',
  rateQuestion: "How were today's words?",
  ratings: { tooEasy: 'Too easy', right: 'Just right', tooHard: 'Too hard' },
  done: 'Done',
  more: 'Learn 5 more words',
  addClassWords: "Add words from today's class",
  todayTitle: "Today's lesson",
  doneTitle: 'Done for today!',
  nothingLeft: 'You have learnt every word we have',
  start: (review, fresh) =>
    review && fresh
      ? `Review ${review}, learn ${fresh} new`
      : fresh
        ? `Learn ${fresh} new ${fresh === 1 ? 'word' : 'words'}`
        : `Review ${words(review)}`,
  resume: (done, total) => `Continue (${done}/${total})`,
  classWordsHint: 'Words your teacher gave you, learnt first next time',
  gradeRow: 'Studying in',
  retry: 'Try again',
  loadFailed: "Couldn't load the lesson. Check your connection and try again.",
  sendFailed: "Couldn't send your answer. Check your connection and try again.",
  trialLearnt: 'Create an account to review them tomorrow.',
  signUp: 'Create a free account',
  savingTrial: 'Saving the words you just learnt…',
};

const messages = { vi, en };
export default messages;

export type LessonMessages = typeof vi;

/** A theme's name in the UI language; the server knows only the Vietnamese one. */
export const topicName = (t: LessonMessages, topic: { id: string; name: string }) =>
  t.topics[topic.id] ?? topic.name;
