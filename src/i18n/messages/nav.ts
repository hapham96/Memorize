/** UI copy for the "nav" namespace. `en` must carry every key `vi` has. */
const vi = {
  /** Keyed by `ActiveTab`. */
  tabs: {
    home: 'Trang chủ',
    learn: 'Luyện tập',
    stats: 'Thống kê',
    profile: 'Cá nhân',
  },
  mainNav: 'Điều hướng chính',
  addWord: 'Thêm từ mới',
  settings: 'Cài đặt',
  support: 'Liên hệ hỗ trợ',
  header: {
    greeting: 'Xin chào!',
    streakKept: 'Hôm nay đã giữ chuỗi',
    streakKeep: 'Học 1 từ để giữ chuỗi hôm nay',
    streakStart: 'Học hôm nay để bắt đầu chuỗi',
    /** The streak badge's value; the space is tight. */
    streakShort: (n: number) => `${n}d`,
    plusOneDay: '+1 ngày 🔥',
    levelXp: (level: number, xp: number, perLevel: number) =>
      `Cấp ${level}, ${xp} trên ${perLevel} XP. Mở thống kê`,
    openStats: 'Mở thống kê',
    wallet: (balance: number) => `${balance} xu. Mở ví`,
    settings: 'Cài đặt',
  },
};

const en: typeof vi = {
  tabs: {
    home: 'Home',
    learn: 'Practice',
    stats: 'Stats',
    profile: 'Profile',
  },
  mainNav: 'Main navigation',
  addWord: 'Add new word',
  settings: 'Settings',
  support: 'Contact support',
  header: {
    greeting: 'Hello!',
    streakKept: 'Streak kept today',
    streakKeep: 'Study 1 word to keep your streak today',
    streakStart: 'Study today to start a streak',
    streakShort: (n) => `${n}d`,
    plusOneDay: '+1 day 🔥',
    levelXp: (level, xp, perLevel) => `Level ${level}, ${xp} of ${perLevel} XP. Open stats`,
    openStats: 'Open stats',
    wallet: (balance) => `${balance} coins. Open wallet`,
    settings: 'Settings',
  },
};

const messages = { vi, en };
export default messages;
