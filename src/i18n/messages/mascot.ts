/** UI copy for the "mascot" namespace. `en` must carry every key `vi` has. */
const vi = {
  /**
   * Memori's speech-bubble lines, hand-written per moment. `{n}` is replaced
   * with the count the caller passes.
   */
  lines: {
    greetMorning: ['Chào buổi sáng! ☀️', 'Sáng nay học vài từ nhé! 🌤️', 'Dậy sớm học bài, giỏi quá! 🌅'],
    greetAfternoon: ['Chào buổi chiều! 🌿', 'Nghỉ trưa xong rồi, học tiếp nào! 📖', 'Chiều nay ôn chút nhé! ✨'],
    greetEvening: ['Chào buổi tối! 🌙', 'Tối nay ôn vài từ trước khi nghỉ nhé! 📚', 'Học một chút rồi thư giãn nha! 🌆'],
    greetNight: ['Khuya rồi đó, học nhẹ thôi nhé! 🌌', 'Ôn vài từ rồi đi ngủ nha! 😴', 'Cú đêm à? Memo thức cùng bạn! 🦉'],
    authLogin: ['Memo nhớ bạn ghé học! 👋', 'Chào mừng bạn quay lại! 🐘', 'Lâu quá không gặp! ✨'],
    authRegister: ['Memo chào bạn mới! ✨', 'Cùng học từ vựng nào! 🎓', 'Voi con không bao giờ quên! 🐘'],
    dueReview: ['Học một lượt nhé! 📚', 'Đến giờ học rồi! 🔔', 'Memo chờ bạn học đó! 🐘'],
    goalDone: ['Đạt mục tiêu rồi! 🏆', 'Hôm nay xuất sắc quá! 🎉', 'Mục tiêu hôm nay: xong! ✅'],
    runDone: ['Xong một lượt rồi, giỏi quá! 🎉', 'Thêm một lượt nhớ lâu! 🧠', 'Tuyệt vời, học xong rồi! ⭐'],
    streakAtRisk: ['Chuỗi {n} ngày sắp mất rồi! 😰', 'Học 1 từ để giữ chuỗi {n} ngày nhé! 🔥', 'Đừng để mất chuỗi {n} ngày nha! 🥺'],
    correct: ['Chính xác! 🎉', 'Giỏi quá! ⭐', 'Đúng rồi! 👏', 'Tuyệt vời! ✨'],
    wrong: ['Không sao, lần sau sẽ nhớ! 💪', 'Suýt đúng rồi! 🤏', 'Memo sẽ nhắc lại từ này! 🔁'],
    resultHigh: ['Xuất sắc quá bạn ơi! 🏆', 'Trí nhớ siêu voi! 🐘', 'Đỉnh thật sự! 🎉'],
    resultLow: ['Cố gắng lên nhé! ⭐', 'Mỗi lần sai là một lần nhớ lâu hơn! 💪', 'Ôn lại rồi mình làm tiếp nha! 📖'],
    emptyLibrary: ['Chưa có từ nào, thêm từ đầu tiên nhé! ✏️', 'Memo đang chờ từ mới đó! 💤'],
    allReviewed: ['Đã ôn hết rồi! 🎉', 'Hết bài rồi, Memo đi ngủ đây! 💤', 'Xong hết rồi, nghỉ ngơi thôi! 😌'],
    loading: ['Đang lật sách… 📖', 'Chờ Memo một chút nhé! ⏳', 'Đang chuẩn bị bài… ✨'],
    battleWin: ['Chiến thắng! 🏆', 'Bạn là nhà vô địch! 🥇', 'Trí nhớ siêu voi! 🐘'],
    battleLoss: ['Trận sau mình thắng! 💪', 'Thua keo này ta bày keo khác! 🔁', 'Ôn thêm rồi phục thù nhé! 📚'],
  },
  /** Accessible names for each mood, keyed by `MascotMood`. */
  moods: {
    idle: 'Memo đứng chờ',
    wave: 'Memo vẫy tay chào',
    happy: 'Memo vui vẻ',
    sad: 'Memo buồn',
    cheer: 'Memo ăn mừng',
    encourage: 'Memo động viên',
    worried: 'Memo lo lắng',
    sleep: 'Memo đang ngủ',
    think: 'Memo đang học',
    fight: 'Memo sẵn sàng chiến đấu',
    icon: 'Biểu tượng Memo',
  },
};

const en: typeof vi = {
  lines: {
    greetMorning: ['Good morning! ☀️', 'A few words this morning? 🌤️', 'Up early to study, nice! 🌅'],
    greetAfternoon: ['Good afternoon! 🌿', 'Lunch break over, back to it! 📖', 'A quick review this afternoon? ✨'],
    greetEvening: ['Good evening! 🌙', 'Review a few words before you rest! 📚', 'Study a little, then unwind! 🌆'],
    greetNight: ["It's late, keep it light! 🌌", 'Review a few words, then bed! 😴', "Night owl? Memo's up with you! 🦉"],
    authLogin: ['Memo missed you! 👋', 'Welcome back! 🐘', 'Long time no see! ✨'],
    authRegister: ['Memo says hi, newcomer! ✨', "Let's learn some words! 🎓", 'An elephant never forgets! 🐘'],
    dueReview: ['Time for a round! 📚', "It's study time! 🔔", 'Memo is waiting for you! 🐘'],
    goalDone: ['Goal reached! 🏆', 'Amazing work today! 🎉', "Today's goal: done! ✅"],
    runDone: ['Round done, great job! 🎉', 'One more round to remember! 🧠', 'Awesome, all done! ⭐'],
    streakAtRisk: ['Your {n}-day streak is slipping! 😰', 'Study 1 word to keep your {n}-day streak! 🔥', "Don't lose your {n}-day streak! 🥺"],
    correct: ['Correct! 🎉', 'Great job! ⭐', "That's right! 👏", 'Awesome! ✨'],
    wrong: ["No worries, you'll get it next time! 💪", 'So close! 🤏', 'Memo will bring this one back! 🔁'],
    resultHigh: ['Outstanding! 🏆', 'Elephant-level memory! 🐘', 'Absolutely brilliant! 🎉'],
    resultLow: ['Keep going! ⭐', 'Every miss helps you remember longer! 💪', "Let's review and try again! 📖"],
    emptyLibrary: ['No words yet, add your first one! ✏️', 'Memo is waiting for new words! 💤'],
    allReviewed: ['All reviewed! 🎉', "All done, Memo's off to nap! 💤", 'Everything done, time to rest! 😌'],
    loading: ['Flipping pages… 📖', 'One moment, Memo’s on it! ⏳', 'Getting your lesson ready… ✨'],
    battleWin: ['Victory! 🏆', "You're the champion! 🥇", 'Elephant-level memory! 🐘'],
    battleLoss: ["We'll win the next one! 💪", 'Lost this round, back with a new plan! 🔁', 'Review more, then get your revenge! 📚'],
  },
  moods: {
    idle: 'Memo standing by',
    wave: 'Memo waving hello',
    happy: 'Memo looking happy',
    sad: 'Memo looking sad',
    cheer: 'Memo celebrating',
    encourage: 'Memo cheering you on',
    worried: 'Memo looking worried',
    sleep: 'Memo sleeping',
    think: 'Memo studying',
    fight: 'Memo ready to battle',
    icon: 'Memo icon',
  },
};

const messages = { vi, en };
export default messages;
