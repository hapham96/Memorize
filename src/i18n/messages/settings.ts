/** UI copy for the "settings" namespace. `en` must carry every key `vi` has. */
const vi = {
  title: 'Cài đặt',
  close: 'Đóng',

  appearance: 'Giao diện',
  light: 'Sáng',
  dark: 'Tối',
  accentColor: 'Màu chủ đề',
  /** Keyed by `ACCENTS[].id`; an accent missing here shows its own label. */
  accents: {
    indigo: 'Indigo',
    ocean: 'Xanh biển',
    sage: 'Sage',
    rose: 'Hồng',
    sunset: 'Cam',
  } as Record<string, string>,
  sound: 'Hiệu ứng âm thanh',
  soundHint: 'Âm báo đúng/sai và khi hoàn thành',
  mascot: 'Hoạt ảnh mascot',
  mascotHint: 'Memori chuyển động và phản ứng theo bạn',

  notifications: 'Thông báo',
  reminders: 'Nhắc ôn tập',
  remindersHint: 'Tối đa 2 nhắc ôn mỗi ngày, thêm nhắc giữ chuỗi lúc 20:00',
  enableBrowserNotifications: 'Bật thông báo trình duyệt',
  installApp: 'Cài app ra màn hình chính',
  notificationsBlocked:
    'Trình duyệt đang chặn thông báo. Mở cài đặt trình duyệt để cho phép thì mới nhận được nhắc nhở.',
  notificationsUnsupported: 'Trình duyệt không hỗ trợ thông báo nên không nhắc được.',
  pushUnsupported: 'Trình duyệt không hỗ trợ thông báo đẩy nên không nhắc được.',
  pushSubscribing: 'Đang bật thông báo đẩy…',
  pushError: 'Không đăng ký được thông báo đẩy, thử tắt rồi bật lại nhé.',
  quietHours: 'Không làm phiền',
  quietHoursHint: (start: number, end: number) => `Tắt nhắc nhở từ ${start}:00 đến ${end}:00`,

  language: 'Ngôn ngữ',
  appLanguage: 'Ngôn ngữ ứng dụng',

  privacy: 'Quyền riêng tư & bảo mật',
  changeNamePassword: 'Đổi tên, mật khẩu',
  privacyPolicy: 'Chính sách bảo mật',
  resetConfirm:
    'Xoá dữ liệu đã lưu trên máy này? XP, cấp, chuỗi ngày và từ vựng trên tài khoản vẫn được giữ.',
  resetData: 'Xoá dữ liệu trên máy này',

  about: 'Giới thiệu & hỗ trợ',
  guide: 'Hướng dẫn sử dụng',
  aboutApp: 'Giới thiệu Memoraise',
  support: 'Liên hệ hỗ trợ',
  supportHint: 'Gặp lỗi hay cần giúp? Gửi mail hoặc gọi cho tụi mình.',
};

const en: typeof vi = {
  title: 'Settings',
  close: 'Close',

  appearance: 'Appearance',
  light: 'Light',
  dark: 'Dark',
  accentColor: 'Theme color',
  accents: {
    indigo: 'Indigo',
    ocean: 'Ocean',
    sage: 'Sage',
    rose: 'Rose',
    sunset: 'Orange',
  },
  sound: 'Sound effects',
  soundHint: 'Right/wrong and completion sounds',
  mascot: 'Mascot animations',
  mascotHint: 'Memori moves and reacts to you',

  notifications: 'Notifications',
  reminders: 'Review reminders',
  remindersHint: 'Up to 2 review reminders a day, plus a streak reminder at 8 PM',
  enableBrowserNotifications: 'Allow browser notifications',
  installApp: 'Add the app to your home screen',
  notificationsBlocked:
    'Your browser is blocking notifications. Allow them in your browser settings to get reminders.',
  notificationsUnsupported: 'This browser doesn’t support notifications, so reminders can’t be sent.',
  pushUnsupported: 'This browser doesn’t support push notifications, so reminders can’t be sent.',
  pushSubscribing: 'Turning on push notifications…',
  pushError: 'Couldn’t set up push notifications. Try turning them off and on again.',
  quietHours: 'Do not disturb',
  quietHoursHint: (start, end) => `No reminders from ${start}:00 to ${end}:00`,

  language: 'Language',
  appLanguage: 'App language',

  privacy: 'Privacy & security',
  changeNamePassword: 'Change name or password',
  privacyPolicy: 'Privacy policy',
  resetConfirm:
    'Clear the data saved on this device? Your XP, level, streak and words stay on your account.',
  resetData: 'Clear data on this device',

  about: 'About & support',
  guide: 'How to use the app',
  aboutApp: 'About Memoraise',
  support: 'Contact support',
  supportHint: 'Found a bug or need help? Email or call us.',
};

const messages = { vi, en };
export default messages;
