/** UI copy for the "notifications" namespace. `en` must carry every key `vi` has. */
const vi = {
  title: 'Mai Memo nhắc bạn ôn nhé?',
  midSittingTitle: 'Mai Memo nhắc bạn ôn lại các từ này nhé?',
  midSittingBody:
    'Từ mới nhớ lâu hơn khi được ôn đúng lúc. Memo sẽ nhắc bạn vào ngày mai, bạn học tiếp ngay bây giờ.',
  installTitle: 'Cài MemoRaise để nhận nhắc ôn',
  homeScreenBody: 'iPhone/iPad chỉ nhắc được khi Memoraise nằm trên màn hình chính:',
  permissionBody:
    'Tối đa 2 lần nhắc ôn mỗi ngày, thêm một lần nhắc giữ chuỗi buổi tối nếu bạn chưa học.',
  /** Safari's add-to-home-screen steps, in order. */
  homeScreenSteps: {
    share: 'Bấm nút Chia sẻ của trình duyệt',
    add: 'Chọn “Thêm vào MH chính”',
    open: 'Mở Memoraise từ biểu tượng mới và đăng nhập',
  },
  enable: 'Bật nhắc',
  later: 'Để sau',
};

const en: typeof vi = {
  title: 'Want Memo to remind you tomorrow?',
  midSittingTitle: 'Want Memo to remind you to review these words tomorrow?',
  midSittingBody:
    'New words stick when you review them at the right time. Memo will remind you tomorrow; keep studying now.',
  installTitle: 'Add MemoRaise to get review reminders',
  homeScreenBody: 'iPhone/iPad can only send reminders when Memoraise is on your home screen:',
  permissionBody:
    "Up to 2 review reminders a day, plus one in the evening to keep your streak if you haven't studied.",
  homeScreenSteps: {
    share: "Tap the browser's Share button",
    add: 'Choose “Add to Home Screen”',
    open: 'Open Memoraise from the new icon and sign in',
  },
  enable: 'Turn on reminders',
  later: 'Later',
};

const messages = { vi, en };
export default messages;
