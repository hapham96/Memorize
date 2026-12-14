/** UI copy for the "guide" namespace. `en` must carry every key `vi` has. */
const vi = {
  dialogLabel: 'Hướng dẫn sử dụng',
  progress: (current: number, total: number) => `Hướng dẫn · ${current}/${total}`,
  close: 'Đóng hướng dẫn',
  page: (n: number) => `Trang ${n}`,
  previous: 'Trang trước',
  skip: 'Bỏ qua',
  next: 'Tiếp tục',
  addFirstWord: 'Thêm từ đầu tiên',
  later: 'Để sau, tôi tự khám phá',
  /** The core loop, in order. */
  flow: {
    add: 'Thêm từ',
    practice: 'Luyện tập',
    review: 'Ôn đúng hạn',
    remind: 'Được nhắc',
  },
  /** The library statuses, in the order a word earns them. */
  states: {
    new: 'Mới',
    learning: 'Đang học',
    review: 'Đang ôn',
    mastered: 'Thành thạo',
  },
  welcome: {
    title: 'Chào mừng đến Memoraise!',
    subtitle: 'Bạn học từ app gợi ý và từ bạn tự thêm. Đây là vòng lặp mỗi ngày:',
    /** Rendered as `before` + bold `bold` + `after`. */
    noteBefore: 'Chỉ cần ',
    noteBold: '5–10 phút mỗi ngày',
    noteAfter: '. App tự tính khi nào bạn sắp quên một từ và đưa nó quay lại đúng lúc đó.',
  },
  add: {
    title: '1. Thêm từ vựng',
    subtitle: 'Bấm nút + ở góc trên (hoặc trên Trang chủ) để mở form thêm từ.',
    lookupTitle: 'Gõ từ, chọn gợi ý',
    lookupBody:
      'App tự điền phiên âm IPA, loại từ, định nghĩa và câu ví dụ. Bạn chỉ cần sửa lại nghĩa theo cách mình hiểu.',
    excelTitle: 'Nhập hàng loạt từ Excel',
    excelBody:
      'Tải file mẫu ngay trong form, điền danh sách từ rồi tải lên — thêm hàng chục từ chỉ trong một lần.',
    xpTitle: '+20 XP mỗi từ mới (tối đa 10 từ/ngày)',
    xpBody: 'Mỗi từ thêm vào sẽ vào hàng đợi ôn tập ngay lập tức.',
  },
  practice: {
    title: '2. Luyện tập',
    subtitle:
      'Ở mục Bộ từ, chọn cả bộ hoặc từng từ rồi bấm Luyện ngay. Từ chưa đến hạn vẫn luyện được; từ đang chờ ôn thì ôn ở Trang chủ.',
    flashcardTitle: 'Flashcard',
    flashcardBody: 'Lật thẻ, nghe phát âm, tự chấm mức độ nhớ — cách tốt nhất để học từ mới.',
    quizTitle: 'Trắc nghiệm, nối cặp & gõ từ',
    quizBody: 'Chọn nghĩa đúng, nối từ với nghĩa, điền chỗ trống hoặc gõ từ theo nghĩa.',
    listenTitle: 'Nghe',
    listenBody: 'Nghe phát âm rồi gõ lại từ — luyện tai và chính tả cùng lúc.',
    chainTitle: 'Chuỗi nhớ',
    chainBody: 'Chọn 3–8 từ, AI nối chúng thành chuỗi nguyên nhân → kết quả để nhớ cùng nhau.',
    storyTitle: 'Truyện chêm · Diglot Weave',
    storyBody:
      'Truyện ngắn tiếng Việt cài các từ tiếng Anh bạn đã lưu. Chạm vào từ để xem nghĩa và nghe.',
    battleTitle: 'Battle Game',
    battleBody: 'Đấu từ vựng trực tiếp với 1–3 bạn bè qua mã phòng.',
  },
  srs: {
    title: '3. Ôn tập hoạt động thế nào?',
    subtitle:
      'Nút "Học N từ hôm nay" ở Trang chủ dùng thuật toán lặp lại ngắt quãng (SM-2): bạn ôn một từ ngay trước khi sắp quên nó.',
    rateHeading: 'Lật thẻ rồi tự chấm',
    forgot: 'Quên: từ quay lại từ đầu',
    remembered: 'Hơi nhớ, Nhớ rõ: khoảng cách giãn dần',
    scheduleHeading: 'Lịch ôn khi bạn nhớ tốt',
    gaps: ['1 ngày', '6 ngày', '~2 tuần', '~1 tháng+'],
    scheduleNote:
      'Nhớ càng rõ, lần ôn sau càng xa. Hãy chấm thật lòng — chấm sai chỉ khiến bạn quên nhanh hơn.',
    statesHeading: 'Trạng thái của một từ',
    /** Rendered as `before` + bold `bold` + `after`. */
    masteredBefore: 'Khi khoảng cách ôn đạt từ 180 ngày trở lên, từ được tính là ',
    masteredBold: 'Thành thạo',
    masteredAfter: '.',
  },
  reminders: {
    title: '4. Nhắc nhở & tiến độ',
    subtitle: 'Bạn không cần nhớ lịch ôn — app sẽ nhắc khi có từ đến hạn.',
    notifyTitle: 'Bật thông báo',
    notifyBody:
      'Vào Cài đặt (biểu tượng bánh răng) → bật thông báo và chọn tần suất nhắc. Trong app sẽ hiện thẻ nhắc khi có từ cần ôn.',
    streakTitle: 'Chuỗi ngày & XP',
    streakBody:
      'Học mỗi ngày để giữ streak. +5 XP mỗi nghĩa nhớ đúng (kể cả flashcard), +10 XP khi xong một vòng luyện có từ 5 lượt ôn, lên cấp mỗi 300 XP.',
    statsTitle: 'Thống kê & đua top',
    statsBody:
      'Xem số từ đã học, đang ôn, đã thành thạo và hoạt động 7 ngày gần nhất. Bảng xếp hạng Top 10 tính điểm theo tháng và làm mới vào đầu mỗi tháng — học đều để giữ chỗ trên bảng!',
    libraryTitle: 'Cá nhân → Kho từ',
    libraryBody: 'Tìm, sửa nghĩa, xoá từ và xuất toàn bộ kho từ ra Excel.',
  },
  ready: {
    title: 'Sẵn sàng rồi!',
    subtitle: 'Hãy bắt đầu bằng việc thêm vài từ bạn đang muốn học.',
    /** Each tip is rendered as `before` + bold `bold` + `after`. */
    tip1Before: '💡 Mẹo: thêm khoảng ',
    tip1Bold: '5–10 từ',
    tip1After: ' rồi học bằng Flashcards trước.',
    tip2Before: '📅 Sau đó mỗi ngày bấm nút ',
    tip2Bold: 'Học',
    tip2After: ' ở Trang chủ để học hết các từ đến hạn.',
    tip3Before: '⚙️ Bạn có thể xem lại hướng dẫn này bất cứ lúc nào trong ',
    tip3Bold: 'Cài đặt',
    tip3After: '.',
  },
};

const en: typeof vi = {
  dialogLabel: 'How to use the app',
  progress: (current, total) => `Guide · ${current}/${total}`,
  close: 'Close guide',
  page: (n) => `Page ${n}`,
  previous: 'Previous page',
  skip: 'Skip',
  next: 'Continue',
  addFirstWord: 'Add your first word',
  later: "Later, I'll explore on my own",
  flow: {
    add: 'Add words',
    practice: 'Practice',
    review: 'Review on time',
    remind: 'Get reminded',
  },
  states: {
    new: 'New',
    learning: 'Learning',
    review: 'Reviewing',
    mastered: 'Mastered',
  },
  welcome: {
    title: 'Welcome to Memoraise!',
    subtitle: 'You learn words the app suggests and words you add yourself. Here is the daily loop:',
    noteBefore: 'All it takes is ',
    noteBold: '5–10 minutes a day',
    noteAfter: ". The app works out when you're about to forget a word and brings it back right then.",
  },
  add: {
    title: '1. Add words',
    subtitle: 'Tap the + button at the top (or on Home) to open the add-word form.',
    lookupTitle: 'Type a word, pick a suggestion',
    lookupBody:
      'The app fills in the IPA, part of speech, definition and an example. Just adjust the meaning to how you understand it.',
    excelTitle: 'Bulk import from Excel',
    excelBody:
      'Download the template right in the form, fill in your words and upload — dozens of words in one go.',
    xpTitle: '+20 XP per new word (up to 10 words a day)',
    xpBody: 'Every word you add joins the review queue right away.',
  },
  practice: {
    title: '2. Practice',
    subtitle:
      "Under Sets, pick a whole set or single words and tap Practise now. Words not yet due can still be practised; words waiting for review are reviewed on Home.",
    flashcardTitle: 'Flashcards',
    flashcardBody: 'Flip cards, hear the pronunciation, rate how well you remember — the best way to learn new words.',
    quizTitle: 'Multiple choice, matching & typing',
    quizBody: 'Pick the right meaning, match words to meanings, fill in the blank or type the word from its meaning.',
    listenTitle: 'Listening',
    listenBody: 'Hear the pronunciation, then type the word — train your ear and spelling at once.',
    chainTitle: 'Memory chain',
    chainBody: 'Pick 3–8 words and AI links them into a cause → effect chain so you remember them together.',
    storyTitle: 'Diglot Weave',
    storyBody:
      'A short Vietnamese story woven with your saved English words. Tap a word for its meaning and sound.',
    battleTitle: 'Battle Game',
    battleBody: 'Go head to head on vocabulary with 1–3 friends using a room code.',
  },
  srs: {
    title: '3. How does reviewing work?',
    subtitle:
      'The "Study N words today" button on Home uses spaced repetition (SM-2): you review a word just before you would forget it.',
    rateHeading: 'Flip the card, then rate yourself',
    forgot: 'Forgot: the word starts over',
    remembered: 'Unsure, Got it: the gaps grow',
    scheduleHeading: 'Review schedule when you remember well',
    gaps: ['1 day', '6 days', '~2 weeks', '~1 month+'],
    scheduleNote:
      'The better you remember, the later the next review. Rate honestly — rating too high only makes you forget sooner.',
    statesHeading: "A word's status",
    masteredBefore: 'Once the review gap reaches 180 days or more, the word counts as ',
    masteredBold: 'Mastered',
    masteredAfter: '.',
  },
  reminders: {
    title: '4. Reminders & progress',
    subtitle: "No need to remember your schedule — the app reminds you when words are due.",
    notifyTitle: 'Turn on notifications',
    notifyBody:
      'Open Settings (the gear icon) → turn on notifications and choose how often to be reminded. The app also shows a reminder card when words need review.',
    streakTitle: 'Streak & XP',
    streakBody:
      'Study every day to keep your streak. +5 XP for each meaning you remember (flashcards included), +10 XP for finishing a practice round with at least 5 reviews, and a level up every 300 XP.',
    statsTitle: 'Stats & leaderboard',
    statsBody:
      "See how many words you've learnt, are reviewing and have mastered, plus your last 7 days of activity. The Top 10 leaderboard scores by month and resets at the start of each month — study steadily to keep your spot!",
    libraryTitle: 'Profile → Word library',
    libraryBody: 'Search, edit meanings, delete words and export your whole library to Excel.',
  },
  ready: {
    title: "You're all set!",
    subtitle: 'Start by adding a few words you want to learn.',
    tip1Before: '💡 Tip: add about ',
    tip1Bold: '5–10 words',
    tip1After: ' and study them with Flashcards first.',
    tip2Before: '📅 Then each day, tap ',
    tip2Bold: 'Study',
    tip2After: ' on Home to get through every due word.',
    tip3Before: '⚙️ You can reopen this guide anytime in ',
    tip3Bold: 'Settings',
    tip3After: '.',
  },
};

const messages = { vi, en };
export default messages;
