/** UI copy for the "chain" namespace. `en` must carry every key `vi` has. */
const vi = {
  title: 'Chuỗi nhớ',
  xuPrice: (xu: number) => ` (${xu} xu)`,
  errors: {
    outOfAi: 'Hết lượt AI hôm nay rồi, mai thử lại nhé.',
    wordGone: 'Có từ không còn trong kho. Quay lại chọn từ khác nhé.',
    chainGone: 'Chuỗi này không còn nữa.',
    generic: 'Chưa làm được, kiểm tra kết nối rồi thử lại nhé.',
  },
  busy: {
    linking: 'Memo đang nối các từ…',
    finding: 'Memo đang tìm từ hợp…',
    adding: 'Đang thêm từ…',
    deleting: 'Đang xoá…',
  },
  pickSuggested: (headwords: string) =>
    `Chọn từ ghép với ${headwords}. Từ mới được lưu vào cùng bộ từ.`,
  noneFound: 'Chưa tìm được từ nào hợp.',
  sourceNew: 'Mới',
  sourceOwned: 'Đã có',
  addTicked: (n: number) => `Thêm ${n || ''} từ đã chọn`,
  skipAdding: 'Không thêm',
  wordCount: (n: number, min: number, max: number) => `${n} từ (cần ${min} đến ${max})`,
  removeWord: (headword: string) => `Bỏ ${headword}`,
  cannotLink: 'Các từ này chưa nối được thành chuỗi. Bỏ bớt hoặc bổ sung từ rồi thử lại.',
  create: 'Tạo chuỗi nhớ',
  supplement: 'Bổ sung từ',
  rightPlaces: (right: number, total: number) =>
    `Bạn xếp đúng ${right}/${total} vị trí. Đây là chuỗi gợi ý:`,
  back: 'Quay lại',
  moreActions: 'Thao tác khác',
  tryOrdering: 'Thử tự sắp xếp',
  recreate: 'Tạo lại',
  confirmDelete: 'Xoá thật',
  keep: 'Giữ lại',
  delete: 'Xoá chuỗi này',
  practiseLinks: 'Luyện: điền liên kết',

  /** ChainViews. */
  roles: {
    cause: 'Nguyên nhân',
    middle: 'Diễn biến',
    result: 'Kết quả',
  },
  listenTo: (headword: string) => `Nghe ${headword}`,
  tapHint: 'Bấm vào từ để xem nghĩa, bấm loa để nghe',
  leftOut: 'Từ không đưa vào chuỗi',
  orderPrompt: 'Theo bạn, từ nào dẫn tới từ nào? Bấm lần lượt từ nguyên nhân đến kết quả.',
  showSuggested: 'Xem chuỗi gợi ý',
  pickLink: 'Chọn liên kết cho ô đang sáng',
  firstTry: (right: number, total: number) => `Đúng ngay lần đầu ${right}/${total} liên kết`,
  reviewChain: 'Xem lại chuỗi',

  /** SavedChains. */
  saved: 'Chuỗi nhớ đã lưu',
  collapse: 'Thu gọn',
  showAll: (n: number) => `Xem tất cả (${n})`,
};

const en: typeof vi = {
  title: 'Memory chain',
  xuPrice: (xu) => ` (${xu} xu)`,
  errors: {
    outOfAi: "You're out of AI uses for today. Try again tomorrow.",
    wordGone: 'Some words are no longer in your library. Go back and pick others.',
    chainGone: 'This chain no longer exists.',
    generic: "Couldn't do that. Check your connection and try again.",
  },
  busy: {
    linking: 'Memo is linking the words…',
    finding: 'Memo is finding words that fit…',
    adding: 'Adding words…',
    deleting: 'Deleting…',
  },
  pickSuggested: (headwords) =>
    `Pick words to pair with ${headwords}. New words are saved to the same set.`,
  noneFound: "Couldn't find any words that fit.",
  sourceNew: 'New',
  sourceOwned: 'Owned',
  addTicked: (n) => (n ? `Add ${n} selected ${n === 1 ? 'word' : 'words'}` : 'Add selected words'),
  skipAdding: "Don't add",
  wordCount: (n, min, max) => `${n} ${n === 1 ? 'word' : 'words'} (${min} to ${max} needed)`,
  removeWord: (headword) => `Remove ${headword}`,
  cannotLink: "These words couldn't be linked into a chain. Remove some or add more, then try again.",
  create: 'Create memory chain',
  supplement: 'Add more words',
  rightPlaces: (right, total) =>
    `You placed ${right}/${total} correctly. Here is the suggested chain:`,
  back: 'Back',
  moreActions: 'More actions',
  tryOrdering: 'Try ordering it yourself',
  recreate: 'Regenerate',
  confirmDelete: 'Delete',
  keep: 'Keep',
  delete: 'Delete this chain',
  practiseLinks: 'Practise: fill in the links',

  roles: {
    cause: 'Cause',
    middle: 'Development',
    result: 'Result',
  },
  listenTo: (headword) => `Listen to ${headword}`,
  tapHint: 'Tap a word to see its meaning, tap the speaker to hear it',
  leftOut: 'Words left out of the chain',
  orderPrompt: 'Which word leads to which? Tap them in order, from cause to result.',
  showSuggested: 'See the suggested chain',
  pickLink: 'Pick the link for the highlighted slot',
  firstTry: (right, total) => `${right}/${total} links right on the first try`,
  reviewChain: 'Back to the chain',

  saved: 'Saved memory chains',
  collapse: 'Show less',
  showAll: (n) => `Show all (${n})`,
};

const messages = { vi, en };
export default messages;
