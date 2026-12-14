/** UI copy for the "app" namespace. `en` must carry every key `vi` has. */
const vi = {
  errors: {
    nothingToReview: 'Không còn từ nào chờ ôn.',
    queueFailed: 'Không thể tải danh sách ôn. Vui lòng thử lại sau.',
    haveAllStarterWords: 'Bạn đã có hết từ trong danh sách này.',
    moreWordsFailed: 'Không thể lấy thêm từ. Vui lòng thử lại sau.',
  },
};

const en: typeof vi = {
  errors: {
    nothingToReview: 'No words are waiting for review.',
    queueFailed: "Couldn't load your review list. Please try again later.",
    haveAllStarterWords: 'You already have every word on this list.',
    moreWordsFailed: "Couldn't get more words. Please try again later.",
  },
};

const messages = { vi, en };
export default messages;
