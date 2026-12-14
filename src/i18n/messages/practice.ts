/** UI copy for the "practice" namespace. `en` must carry every key `vi` has. */
const vi = {
  title: 'Luyện tập',
  sections: {
    words: 'Luyện bộ từ',
    chains: 'Chuỗi nhớ',
    stories: 'Truyện chêm · Diglot Weave',
  },
  /** Keyed by `PracticeMode`. */
  modes: {
    flashcard: {
      label: 'Flashcard',
      hint: 'Thẻ lật truyền thống: nhìn từ, nhẩm nghĩa trong đầu rồi lật thẻ xem đáp án và tự chấm mình nhớ đến đâu.',
    },
    multiple_choice: {
      label: 'Trắc nghiệm nghĩa',
      hint: 'Nhìn từ tiếng Anh, chọn nghĩa đúng trong vài đáp án. Nhẹ nhàng, hợp với từ mới học.',
    },
    match: {
      label: 'Nối cặp',
      hint: 'Nối nhiều từ với nghĩa của chúng cùng lúc: chọn một từ, rồi chọn nghĩa đi kèm.',
    },
    listening: {
      label: 'Nghe',
      hint: 'Nghe phát âm rồi gõ lại đúng từ vừa nghe. Luyện tai và chính tả.',
    },
    fill_in_blank: {
      label: 'Điền chỗ trống',
      hint: 'Đọc một câu ví dụ bị khuyết một từ và gõ từ còn thiếu, để nhớ từ trong ngữ cảnh.',
    },
    typing: {
      label: 'Gõ từ theo nghĩa',
      hint: 'Nhìn nghĩa, tự gõ ra từ tiếng Anh (từ dài có gợi ý vài chữ đầu). Khó nhất, nhớ lâu nhất.',
    },
  },
  autoModeHint:
    'Không cần chọn: ứng dụng tự trộn các kiểu luyện bên dưới và xếp từ dễ đến khó cho bạn.',
  autoLabel: 'Tự động:',
  autoChip: 'Tự động (dễ → khó)',
  modeCount: (n: number) => `${n} kiểu`,
  howToPractise: 'Cách luyện',
  needsFourWords: 'Trắc nghiệm và nối cặp cần ít nhất 4 từ khác nhau.',
  errors: {
    loadLibrary: 'Không tải được kho từ, kiểm tra kết nối rồi mở lại tab này.',
    restoreSitting: 'Không khôi phục được buổi luyện tập trước. Bạn có thể bắt đầu buổi mới.',
    noPractisable:
      'Không từ nào đã chọn luyện được với các chế độ này. Chọn thêm từ hoặc chế độ khác nhé.',
    cannotStart: 'Không bắt đầu được, kiểm tra kết nối rồi thử lại nhé.',
  },
  emptyLibrary: 'Chưa có từ nào để luyện',
  addNewWord: 'Thêm từ mới',
  needAtLeast: (n: number) => `Cần ít nhất ${n} từ để luyện`,
  addMore: (n: number) => `Thêm ${n} từ nữa để luyện`,
  getStarterWords: 'Lấy từ khởi đầu',
  addWord: 'Thêm từ',
  favorites: 'Yêu thích',
  oftenMissed: 'Từ hay sai',
  oftenMissedWhat: 'Từ hay sai là gì?',
  oftenMissedHelp:
    'Từ hay sai là từ bạn quên từ 2 lần trở lên trong 30 ngày qua. Trả lời đúng chưa làm nó mất ngay: nó tự rời danh sách khi 30 ngày gần nhất còn dưới 2 lần quên.',
  resumeTitle: 'Làm tiếp buổi đang dở',
  resumeDetail: (words: number, round: number) => `${words} từ · vòng ${round}`,
  reviewWaiting: (n: number) => `${n} từ đang chờ ôn`,
  reviewNow: 'Ôn ngay →',
  chooseWords: 'Chọn từ muốn luyện',
  chooseChainWords: (max: number) => `Chọn từ cho chuỗi nhớ (tối đa ${max})`,
  findingWords: 'Đang tìm từ hợp…',
  suggestChain: 'Gợi ý chuỗi cho tôi',
  xuPrice: (xu: number) => ` (${xu} xu)`,
  pickWordsMyself: 'Tự chọn từ',
  menu: {
    wordsLoading: 'Chọn từ và cách luyện',
    wordsReady: (n: number) => `${n} từ sẵn sàng · chọn từ và cách luyện`,
    chainsSubtitle: 'Nối vài từ thành câu chuyện nguyên nhân → kết quả',
    battle: 'Battle',
    battleSubtitle: 'Đấu từ vựng trực tiếp với 1–3 bạn bè',
  },
  chainPickerTitle: 'Chọn từ cho chuỗi',
  chainTooMany: (count: number, max: number) =>
    `Đang chọn ${count} từ, chuỗi nhớ dùng tối đa ${max}. Mở bộ từ rồi tick từng từ.`,
  makeChain: (n: number) => `Tạo chuỗi nhớ · ${n} từ`,
  pickToMakeChain: 'Chọn từ để tạo chuỗi',
  clearAll: 'Bỏ chọn hết',
  unfinishedAsk: 'Bạn còn một buổi đang dở. Làm tiếp hay bắt đầu buổi mới?',
  continue: 'Làm tiếp',
  newSitting: 'Buổi mới',
  pickAtLeastOne: 'Chọn ít nhất 1 từ hoặc 1 bộ để bắt đầu',
  practiseNow: (n: number) => `Luyện ngay · ${n} từ`,

  /** WordPicker. */
  picker: {
    defaultSetName: 'Bộ từ',
    chooseWholeSet: (name: string) => `Chọn cả bộ ${name}`,
  },

  /** PracticeSession. */
  session: {
    problems: {
      replaced: 'Buổi này đã được thay bằng buổi mới ở máy khác.',
      gone: 'Không khôi phục được buổi luyện tập này.',
      offline: 'Chưa gửi được, kiểm tra kết nối rồi thử lại nhé.',
    },
    scheduled: (n: number) => `✓ ${n} từ đã vào lịch ôn, mai app nhắc bạn`,
    waiting: (n: number, minutes: number) => `↻ ${n} từ gặp lại sau khoảng ${minutes} phút`,
    notCounted: 'Luyện tiếp bây giờ vẫn được, nhưng chưa tính vào lịch ôn.',
    nothingDue: 'Hôm nay không còn gì đến hạn. Luyện thêm cũng được, không ảnh hưởng lịch.',
    exit: 'Thoát, lần sau làm tiếp',
    progress: (round: number, remaining: number) => `Vòng ${round} · còn ${remaining} từ`,
    latestSitting: 'Làm buổi mới nhất',
    pickForNew: 'Chọn từ cho buổi mới',
    quit: 'Thoát',
    allDone: 'Hết từ rồi, xong buổi!',
    roundDone: (round: number) => `Xong vòng ${round}`,
    roundXp: (xp: number) => `+${xp} XP thưởng vòng`,
    remembered: 'Đã nhớ',
    weak: 'Còn yếu',
    keepLearning: 'Học tiếp',
    keepPractising: 'Luyện tiếp',
    practiseMore: 'Luyện thêm',
    okLater: 'Tui oke, lát quay lại',
    ok: 'Tui oke',
  },

  /** PracticeQuestionView. */
  question: {
    listen: 'Nghe phát âm',
    dropWord: 'Từ này oke rồi',
    dropPicked: 'Từ đang chọn oke rồi',
    continue: 'Tiếp tục',
    showAnswer: 'Xem đáp án',
    pickMeaning: 'Chọn nghĩa đúng',
    matchHint: 'Nối từ với nghĩa: chọn từ trước, rồi chọn nghĩa',
    listenAndType: 'Nghe rồi gõ lại từ',
    fillBlank: 'Điền vào chỗ trống',
    typeWord: 'Gõ từ có nghĩa này',
    hint: (hint: string) => `Gợi ý: ${hint}`,
    answerLabel: 'Câu trả lời',
    answerPlaceholder: 'Gõ câu trả lời…',
    submit: 'Trả lời',
    correctAnswer: (answer: string) => `Đáp án: ${answer}`,
    giveUp: 'Chưa nhớ ra, xem đáp án',
  },
};

const en: typeof vi = {
  title: 'Practice',
  sections: {
    words: 'Practise words',
    chains: 'Memory chains',
    stories: 'Diglot Weave',
  },
  modes: {
    flashcard: {
      label: 'Flashcards',
      hint: 'Classic flip cards: see the word, recall its meaning, then flip to check and rate how well you knew it.',
    },
    multiple_choice: {
      label: 'Multiple choice',
      hint: 'See the English word and pick the right meaning from a few options. Gentle, good for new words.',
    },
    match: {
      label: 'Match pairs',
      hint: 'Match several words to their meanings at once: pick a word, then its meaning.',
    },
    listening: {
      label: 'Listening',
      hint: 'Hear the word, then type what you heard. Trains your ear and spelling.',
    },
    fill_in_blank: {
      label: 'Fill in the blank',
      hint: 'Read an example sentence with a word missing and type it in, to remember words in context.',
    },
    typing: {
      label: 'Type from meaning',
      hint: 'See the meaning and type the English word (long words show the first letters). Hardest, and sticks longest.',
    },
  },
  autoModeHint:
    'Nothing to pick: the app mixes the practice types below and orders words from easy to hard for you.',
  autoLabel: 'Auto:',
  autoChip: 'Auto (easy → hard)',
  modeCount: (n) => `${n} ${n === 1 ? 'type' : 'types'}`,
  howToPractise: 'How to practise',
  needsFourWords: 'Multiple choice and matching need at least 4 different words.',
  errors: {
    loadLibrary: "Couldn't load your words. Check your connection and reopen this tab.",
    restoreSitting: "Couldn't restore your last session. You can start a new one.",
    noPractisable:
      'None of the chosen words can be practised in these modes. Pick more words or other modes.',
    cannotStart: "Couldn't start. Check your connection and try again.",
  },
  emptyLibrary: 'No words to practise yet',
  addNewWord: 'Add new words',
  needAtLeast: (n) => `You need at least ${n} words to practise`,
  addMore: (n) => `Add ${n} more ${n === 1 ? 'word' : 'words'} to practise`,
  getStarterWords: 'Get starter words',
  addWord: 'Add words',
  favorites: 'Favorites',
  oftenMissed: 'Often missed',
  oftenMissedWhat: 'What are often-missed words?',
  oftenMissedHelp:
    "Often-missed words are ones you forgot 2 or more times in the last 30 days. A right answer doesn't remove one right away: it leaves the list once the last 30 days hold fewer than 2 misses.",
  resumeTitle: 'Resume unfinished session',
  resumeDetail: (words, round) => `${words} ${words === 1 ? 'word' : 'words'} · round ${round}`,
  reviewWaiting: (n) => `${n} ${n === 1 ? 'word' : 'words'} waiting for review`,
  reviewNow: 'Review now →',
  chooseWords: 'Choose words to practise',
  chooseChainWords: (max) => `Choose words for a memory chain (up to ${max})`,
  findingWords: 'Finding words that fit…',
  suggestChain: 'Suggest a chain for me',
  xuPrice: (xu) => ` (${xu} xu)`,
  pickWordsMyself: 'Pick words myself',
  menu: {
    wordsLoading: 'Choose words and how to practise',
    wordsReady: (n) => `${n} ${n === 1 ? 'word' : 'words'} ready · choose words and how to practise`,
    chainsSubtitle: 'Link a few words into a cause → effect story',
    battle: 'Battle',
    battleSubtitle: 'Live vocabulary duels with 1–3 friends',
  },
  chainPickerTitle: 'Choose words for the chain',
  chainTooMany: (count, max) =>
    `${count} words selected; a memory chain uses at most ${max}. Open a set and tick words one by one.`,
  makeChain: (n) => `Create memory chain · ${n} ${n === 1 ? 'word' : 'words'}`,
  pickToMakeChain: 'Choose words to create a chain',
  clearAll: 'Clear selection',
  unfinishedAsk: 'You have an unfinished session. Continue it or start a new one?',
  continue: 'Continue',
  newSitting: 'New session',
  pickAtLeastOne: 'Choose at least 1 word or 1 set to start',
  practiseNow: (n) => `Practise now · ${n} ${n === 1 ? 'word' : 'words'}`,

  picker: {
    defaultSetName: 'Word set',
    chooseWholeSet: (name) => `Select the whole set ${name}`,
  },

  session: {
    problems: {
      replaced: 'This session was replaced by a newer one on another device.',
      gone: "Couldn't restore this practice session.",
      offline: "Couldn't send. Check your connection and try again.",
    },
    scheduled: (n) =>
      `✓ ${n} ${n === 1 ? 'word is' : 'words are'} now scheduled for review; we'll remind you tomorrow`,
    waiting: (n, minutes) =>
      `↻ ${n} ${n === 1 ? 'word comes' : 'words come'} back in about ${minutes} min`,
    notCounted: "You can keep practising now, but it won't count toward your review schedule.",
    nothingDue: "Nothing else is due today. Extra practice is fine; it won't affect your schedule.",
    exit: 'Exit, continue later',
    progress: (round, remaining) => `Round ${round} · ${remaining} left`,
    latestSitting: 'Open the latest session',
    pickForNew: 'Choose words for a new session',
    quit: 'Exit',
    allDone: 'No words left. Session complete!',
    roundDone: (round) => `Round ${round} done`,
    roundXp: (xp) => `+${xp} XP round bonus`,
    remembered: 'Remembered',
    weak: 'Still shaky',
    keepLearning: 'Keep learning',
    keepPractising: 'Keep practising',
    practiseMore: 'Practise more',
    okLater: "I'm good, back later",
    ok: "I'm good",
  },

  question: {
    listen: 'Play pronunciation',
    dropWord: 'I know this one',
    dropPicked: 'I know the selected word',
    continue: 'Continue',
    showAnswer: 'Show answer',
    pickMeaning: 'Pick the right meaning',
    matchHint: 'Match words to meanings: pick a word first, then its meaning',
    listenAndType: 'Listen and type the word',
    fillBlank: 'Fill in the blank',
    typeWord: 'Type the word with this meaning',
    hint: (hint) => `Hint: ${hint}`,
    answerLabel: 'Answer',
    answerPlaceholder: 'Type your answer…',
    submit: 'Submit',
    correctAnswer: (answer) => `Answer: ${answer}`,
    giveUp: "I can't remember, show the answer",
  },
};

const messages = { vi, en };
export default messages;
