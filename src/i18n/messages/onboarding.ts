/** UI copy for the "onboarding" namespace. `en` must carry every key `vi` has. */
const vi = {
  /** OnboardingScreen: the one screen before sign-up. */
  intro: {
    title: 'Nhớ từ vựng tiếng Anh cùng Memo',
    body: 'Mỗi ngày 5 phút. App nhắc bạn ôn đúng từ, ngay trước khi bạn kịp quên.',
    getStarted: 'Bắt đầu',
    haveAccount: 'Tôi đã có tài khoản',
  },
  /** InAppBrowserBar: shown on the first screen inside Facebook, Zalo, TikTok… */
  inAppBar: {
    title: (browser: string) => `Mở bằng ${browser} để nhận nhắc ôn`,
    why: 'Trình duyệt trong app này không bật được thông báo nhắc ôn. Mở bằng trình duyệt thường để không quên từ.',
    how: (browser: string) =>
      `Bấm dấu “…” ở góc màn hình, chọn “Mở bằng trình duyệt” (${browser}). Hoặc sao chép link rồi dán vào ${browser}.`,
    copyLink: 'Sao chép link',
    copied: 'Đã sao chép',
    continueHere: 'Tiếp tục ở đây',
  },
  /** StudyAimModal. */
  studyAim: {
    welcomeTitle: 'Chào mừng bạn đến với Memoraise!',
    welcomeBody: 'Học từ vựng và nhớ lâu hơn: app nhắc bạn ôn đúng lúc sắp quên.',
    welcomeBody2: 'Trả lời 3 câu để Memo chọn từ hợp với bạn.',
    title: 'Mục tiêu học của bạn là gì?',
    subtitle: 'Để chọn đúng từ cho bạn. Đổi lại được trong trang Cá nhân.',
    aimQuestion: 'Bạn học tiếng Anh để làm gì?',
    aimGroupLabel: 'Mục tiêu học của bạn là gì?',
    level: 'Trình độ hiện tại',
    goalQuestion: 'Mỗi ngày bạn muốn học bao nhiêu từ?',
    goalGroupLabel: 'Mục tiêu mỗi ngày',
    continue: 'Tiếp tục',
    later: 'Để sau',
  },
  /** StartLearningModal. */
  startLearning: {
    title: 'Bắt đầu học',
    subtitle: 'Chọn cách bạn muốn bắt đầu. Học thử ngay, chưa cần nhập từ nào.',
    topicsTitle: 'Học bộ từ mẫu theo chủ đề',
    topicsBadge: 'Gợi ý cho người mới',
    topicMeta: (count: number, hint: string) => `${count} từ · ${hint}`,
    suggested: (aimLabel?: string) => `Lấy 10 từ gợi ý${aimLabel ? ` cho ${aimLabel}` : ''}`,
    suggestedHint: 'Hợp với mục tiêu và trình độ bạn vừa chọn',
    addOwn: 'Tôi có danh sách riêng, tự thêm từ',
  },
  /** StarterWordsModal. */
  starterWords: {
    titleMore: 'Chọn từ mới',
    titleStart: 'Chọn từ để bắt đầu',
    subtitle: 'Bỏ chọn những từ bạn đã biết.',
    learn: (n: number) => `Học ${n} từ`,
    swap: 'Đổi từ khác',
    later: 'Để sau',
    skipStart: 'Không lấy, tôi tự thêm từ',
  },
};

const en: typeof vi = {
  intro: {
    title: 'Remember English words with Memo',
    body: "Five minutes a day. The app reminds you to review the right words, just before you'd forget them.",
    getStarted: 'Get started',
    haveAccount: 'I already have an account',
  },
  inAppBar: {
    title: (browser: string) => `Open in ${browser} to get review reminders`,
    why: "This app's built-in browser can't turn on reminders. Open MemoRaise in your regular browser so you don't forget your words.",
    how: (browser: string) =>
      `Tap the “…” menu in the corner and choose “Open in browser” (${browser}). Or copy the link and paste it into ${browser}.`,
    copyLink: 'Copy link',
    copied: 'Copied',
    continueHere: 'Continue here',
  },
  studyAim: {
    welcomeTitle: 'Welcome to Memoraise!',
    welcomeBody: 'Learn words and keep them: the app reminds you to review right before you forget.',
    welcomeBody2: 'Answer 3 questions so Memo can pick words that suit you.',
    title: "What's your learning goal?",
    subtitle: 'So we pick the right words for you. You can change it on your Profile.',
    aimQuestion: 'Why are you learning English?',
    aimGroupLabel: "What's your learning goal?",
    level: 'Current level',
    goalQuestion: 'How many words a day?',
    goalGroupLabel: 'Daily goal',
    continue: 'Continue',
    later: 'Later',
  },
  startLearning: {
    title: 'Start learning',
    subtitle: 'Choose how to begin. Try it right away, no typing needed.',
    topicsTitle: 'Study a starter set by topic',
    topicsBadge: 'Great for beginners',
    topicMeta: (count, hint) => `${count} ${count === 1 ? 'word' : 'words'} · ${hint}`,
    suggested: (aimLabel) => `Get 10 suggested words${aimLabel ? ` for ${aimLabel}` : ''}`,
    suggestedHint: 'Matched to the goal and level you just picked',
    addOwn: 'I have my own list, add words myself',
  },
  starterWords: {
    titleMore: 'Pick new words',
    titleStart: 'Pick words to start',
    subtitle: 'Untick the words you already know.',
    learn: (n) => `Learn ${n} ${n === 1 ? 'word' : 'words'}`,
    swap: 'Show other words',
    later: 'Later',
    skipStart: "No thanks, I'll add my own",
  },
};

const messages = { vi, en };
export default messages;
