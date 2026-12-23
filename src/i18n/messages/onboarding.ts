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
    title: 'Mục tiêu học của bạn là gì?',
    subtitle: 'Để chọn đúng từ cho bạn. Đổi lại được trong trang Cá nhân.',
    aimGroupLabel: 'Mục tiêu học của bạn là gì?',
    level: 'Trình độ hiện tại',
    continue: 'Tiếp tục',
    later: 'Để sau',
  },
  /** StarterWordsModal. */
  starterWords: {
    title: 'Chọn từ mới',
    subtitle: 'Bỏ chọn những từ bạn đã biết.',
    learn: (n: number) => `Học ${n} từ`,
    swap: 'Đổi từ khác',
    later: 'Để sau',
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
    title: "What's your learning goal?",
    subtitle: 'So we pick the right words for you. You can change it on your Profile.',
    aimGroupLabel: "What's your learning goal?",
    level: 'Current level',
    continue: 'Continue',
    later: 'Later',
  },
  starterWords: {
    title: 'Pick new words',
    subtitle: 'Untick the words you already know.',
    learn: (n) => `Learn ${n} ${n === 1 ? 'word' : 'words'}`,
    swap: 'Show other words',
    later: 'Later',
  },
};

const messages = { vi, en };
export default messages;
