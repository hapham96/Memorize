/** UI copy for the "story" namespace, the Weave Story. `en` must carry every key `vi` has. */
const vi = {
  name: 'Truyện chêm · Diglot Weave',
  menuSubtitle: 'Đọc truyện tiếng Việt cài từ bạn đang học',
  intro:
    'Một truyện ngắn tiếng Việt, cài các từ tiếng Anh bạn đã lưu. Đoán nghĩa theo mạch truyện, chạm vào từ để xem lại.',
  needWords: (min: number) => `Cần ít nhất ${min} từ để viết truyện`,
  getSuggestedWords: 'Lấy từ gợi ý',
  addWord: 'Thêm từ mới',
  writing: 'Memo đang viết truyện…',
  write: 'Viết truyện mới',
  xuPrice: (xu: number) => ` (${xu} xu)`,
  saved: 'Truyện đã lưu',
  collapse: 'Thu gọn',
  showAll: (n: number) => `Xem tất cả (${n})`,
  back: 'Quay lại',
  delete: 'Xoá truyện này',
  confirmDelete: 'Xoá thật',
  keep: 'Giữ lại',
  listenTo: (headword: string) => `Nghe ${headword}`,
  errors: {
    outOfStories: 'Hết lượt tạo truyện hôm nay rồi, mai thử lại nhé.',
    tooFewWords: (min: number) => `Cần ít nhất ${min} từ để viết truyện.`,
    storyGone: 'Truyện này không còn nữa.',
    generic: 'Chưa làm được, kiểm tra kết nối rồi thử lại nhé.',
  },
};

const en: typeof vi = {
  name: 'Diglot Weave',
  menuSubtitle: "Read a Vietnamese story woven with words you're learning",
  intro:
    "A short story in Vietnamese with your saved English words woven in. Guess each meaning from the story, and tap a word to check it.",
  needWords: (min) => `You need at least ${min} words for a story`,
  getSuggestedWords: 'Get suggested words',
  addWord: 'Add a new word',
  writing: 'Memo is writing your story…',
  write: 'Write a new story',
  xuPrice: (xu) => ` (${xu} xu)`,
  saved: 'Saved stories',
  collapse: 'Show less',
  showAll: (n) => `Show all (${n})`,
  back: 'Back',
  delete: 'Delete this story',
  confirmDelete: 'Delete',
  keep: 'Keep',
  listenTo: (headword) => `Listen to ${headword}`,
  errors: {
    outOfStories: "You've written all of today's stories. Try again tomorrow.",
    tooFewWords: (min) => `You need at least ${min} words for a story.`,
    storyGone: 'This story no longer exists.',
    generic: "Couldn't do that. Check your connection and try again.",
  },
};

const messages = { vi, en };
export default messages;
